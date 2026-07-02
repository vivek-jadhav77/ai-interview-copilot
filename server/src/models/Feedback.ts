import mongoose, { Document, Schema } from 'mongoose';

export interface IScores {
  overall: number;
  technical: number;
  communication: number;
  confidence: number;
  completeness: number;
  grammar: number;
}

export interface IFeedback extends Document {
  _id: mongoose.Types.ObjectId;
  answerId: mongoose.Types.ObjectId;
  questionId: mongoose.Types.ObjectId;
  interviewId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  scores: IScores;
  missingPoints: string[];
  idealAnswer: string;
  improvements: string[];
  followUpQuestions: string[];
  grammarIssues: string[];
  positivePoints: string[];
  overallFeedback: string;
  isGenerated: boolean;
  createdAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    answerId: { type: Schema.Types.ObjectId, ref: 'Answer', required: true, unique: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    scores: {
      overall: { type: Number, min: 0, max: 100, required: true },
      technical: { type: Number, min: 0, max: 100, required: true },
      communication: { type: Number, min: 0, max: 100, required: true },
      confidence: { type: Number, min: 0, max: 100, required: true },
      completeness: { type: Number, min: 0, max: 100, required: true },
      grammar: { type: Number, min: 0, max: 100, required: true },
    },
    missingPoints: [{ type: String }],
    idealAnswer: { type: String, required: true },
    improvements: [{ type: String }],
    followUpQuestions: [{ type: String }],
    grammarIssues: [{ type: String }],
    positivePoints: [{ type: String }],
    overallFeedback: { type: String, required: true },
    isGenerated: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

feedbackSchema.index({ interviewId: 1 });
feedbackSchema.index({ userId: 1 });

export const Feedback = mongoose.model<IFeedback>('Feedback', feedbackSchema);
