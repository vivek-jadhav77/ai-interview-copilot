import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion extends Document {
  _id: mongoose.Types.ObjectId;
  interviewId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  text: string;
  type: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  order: number;
  followUpQuestions: string[];
  hints: string[];
  expectedKeywords: string[];
  isBookmarked: boolean;
  timeLimit?: number; // seconds
  createdAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    type: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    topic: { type: String, required: true },
    order: { type: Number, required: true },
    followUpQuestions: [{ type: String }],
    hints: [{ type: String }],
    expectedKeywords: [{ type: String }],
    isBookmarked: { type: Boolean, default: false },
    timeLimit: { type: Number },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

questionSchema.index({ interviewId: 1, order: 1 });
questionSchema.index({ userId: 1, isBookmarked: 1 });

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
