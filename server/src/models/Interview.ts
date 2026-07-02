import mongoose, { Document, Schema } from 'mongoose';

export type InterviewType = 
  | 'behavioral' | 'technical' | 'hr' | 'system-design' 
  | 'coding' | 'frontend' | 'backend' | 'fullstack'
  | 'javascript' | 'react' | 'node' | 'mongodb'
  | 'dbms' | 'os' | 'cn' | 'oop' | 'dsa';

export type InterviewDifficulty = 'easy' | 'medium' | 'hard';
export type InterviewMode = 'practice' | 'timed' | 'mock';
export type InterviewStatus = 'setup' | 'in-progress' | 'completed' | 'abandoned';

export interface IInterview extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeId?: mongoose.Types.ObjectId;
  jobDescriptionId?: mongoose.Types.ObjectId;
  title: string;
  type: InterviewType;
  mode: InterviewMode;
  difficulty: InterviewDifficulty;
  status: InterviewStatus;
  totalQuestions: number;
  answeredQuestions: number;
  overallScore?: number;
  duration?: number; // seconds
  startedAt?: Date;
  completedAt?: Date;
  tags: string[];
  notes?: string;
  isBookmarked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const interviewSchema = new Schema<IInterview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume' },
    jobDescriptionId: { type: Schema.Types.ObjectId, ref: 'JobDescription' },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['behavioral', 'technical', 'hr', 'system-design', 'coding', 'frontend', 'backend', 'fullstack', 'javascript', 'react', 'node', 'mongodb', 'dbms', 'os', 'cn', 'oop', 'dsa'],
      required: true,
    },
    mode: {
      type: String,
      enum: ['practice', 'timed', 'mock'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    status: {
      type: String,
      enum: ['setup', 'in-progress', 'completed', 'abandoned'],
      default: 'setup',
    },
    totalQuestions: { type: Number, default: 0 },
    answeredQuestions: { type: Number, default: 0 },
    overallScore: { type: Number, min: 0, max: 100 },
    duration: { type: Number },
    startedAt: { type: Date },
    completedAt: { type: Date },
    tags: [{ type: String }],
    notes: { type: String },
    isBookmarked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, createdAt: -1 });
interviewSchema.index({ userId: 1, status: 1 });
interviewSchema.index({ userId: 1, type: 1 });

export const Interview = mongoose.model<IInterview>('Interview', interviewSchema);
