import mongoose, { Document, Schema } from 'mongoose';

export interface ITopicScore {
  topic: string;
  score: number;
  questionsCount: number;
}

export interface ILearningResource {
  title: string;
  url: string;
  type: 'article' | 'video' | 'course' | 'book' | 'practice';
  priority: 'high' | 'medium' | 'low';
}

export interface IReport extends Document {
  _id: mongoose.Types.ObjectId;
  interviewId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  overallScore: number;
  topicScores: ITopicScore[];
  weakTopics: string[];
  strongTopics: string[];
  totalQuestions: number;
  answeredQuestions: number;
  skippedQuestions: number;
  averageResponseTime: number;
  totalDuration: number;
  learningPath: ILearningResource[];
  recommendations: string[];
  summary: string;
  pdfUrl?: string;
  generatedAt: Date;
  createdAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    overallScore: { type: Number, min: 0, max: 100, required: true },
    topicScores: [{
      topic: { type: String, required: true },
      score: { type: Number, min: 0, max: 100, required: true },
      questionsCount: { type: Number, required: true },
    }],
    weakTopics: [{ type: String }],
    strongTopics: [{ type: String }],
    totalQuestions: { type: Number, required: true },
    answeredQuestions: { type: Number, required: true },
    skippedQuestions: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 },
    learningPath: [{
      title: String,
      url: String,
      type: { type: String, enum: ['article', 'video', 'course', 'book', 'practice'] },
      priority: { type: String, enum: ['high', 'medium', 'low'] },
    }],
    recommendations: [{ type: String }],
    summary: { type: String, required: true },
    pdfUrl: { type: String },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

reportSchema.index({ userId: 1, generatedAt: -1 });

export const Report = mongoose.model<IReport>('Report', reportSchema);
