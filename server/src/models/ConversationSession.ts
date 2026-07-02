import mongoose, { Document, Schema } from 'mongoose';

// Company presets that influence interview style
export type CompanyPreset =
  | 'generic' | 'google' | 'microsoft' | 'amazon' | 'meta' | 'atlassian' | 'startup';

export interface IConversationMessage {
  role: 'interviewer' | 'candidate';
  content: string;
  questionId?: mongoose.Types.ObjectId;
  timestamp: Date;
}

// Stores the full conversational context for a running interview session
export interface IConversationSession extends Document {
  _id: mongoose.Types.ObjectId;
  interviewId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  companyPreset: CompanyPreset;
  systemPrompt: string;
  messages: IConversationMessage[];
  currentQuestionIndex: number;
  totalQuestionsPlanned: number;
  isComplete: boolean;
  resumeContext: string;
  jdContext: string;
  previousPerformanceSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSessionSchema = new Schema<IConversationSession>(
  {
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyPreset: {
      type: String,
      enum: ['generic', 'google', 'microsoft', 'amazon', 'meta', 'atlassian', 'startup'],
      default: 'generic',
    },
    systemPrompt: { type: String, required: true },
    messages: [{
      role: { type: String, enum: ['interviewer', 'candidate'], required: true },
      content: { type: String, required: true },
      questionId: { type: Schema.Types.ObjectId, ref: 'Question' },
      timestamp: { type: Date, default: Date.now },
    }],
    currentQuestionIndex: { type: Number, default: 0 },
    totalQuestionsPlanned: { type: Number, default: 8 },
    isComplete: { type: Boolean, default: false },
    resumeContext: { type: String, default: '' },
    jdContext: { type: String, default: '' },
    previousPerformanceSummary: { type: String },
  },
  { timestamps: true }
);

conversationSessionSchema.index({ interviewId: 1 });
conversationSessionSchema.index({ userId: 1, isComplete: 1 });

export const ConversationSession = mongoose.model<IConversationSession>(
  'ConversationSession',
  conversationSessionSchema
);
