import mongoose, { Document, Schema } from 'mongoose';

export interface IAnswer extends Document {
  _id: mongoose.Types.ObjectId;
  questionId: mongoose.Types.ObjectId;
  interviewId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  textAnswer?: string;
  voiceTranscript?: string;
  answerType: 'text' | 'voice' | 'both';
  timeTaken: number; // seconds
  wordCount: number;
  isSkipped: boolean;
  autosaveCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<IAnswer>(
  {
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    textAnswer: { type: String },
    voiceTranscript: { type: String },
    answerType: { type: String, enum: ['text', 'voice', 'both'], default: 'text' },
    timeTaken: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    isSkipped: { type: Boolean, default: false },
    autosaveCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

answerSchema.index({ interviewId: 1 });
answerSchema.index({ questionId: 1 }, { unique: true });

export const Answer = mongoose.model<IAnswer>('Answer', answerSchema);
