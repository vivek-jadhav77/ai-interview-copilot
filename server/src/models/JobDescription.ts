import mongoose, { Document, Schema } from 'mongoose';

export interface IJDParsedData {
  jobTitle: string;
  company: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience: string;
  technologies: string[];
  responsibilities: string[];
  qualifications: string[];
  jobType: string;
  location: string;
  salary?: string;
}

export interface IJDAnalysis {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  overallFeedback: string;
}

export interface IJobDescription extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  company?: string;
  rawText: string;
  parsedData?: IJDParsedData;
  resumeComparison?: {
    resumeId: mongoose.Types.ObjectId;
    analysis: IJDAnalysis;
    analyzedAt: Date;
  };
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const jobDescriptionSchema = new Schema<IJobDescription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    rawText: { type: String, required: true },
    parsedData: {
      jobTitle: String,
      company: String,
      requiredSkills: [String],
      preferredSkills: [String],
      requiredExperience: String,
      technologies: [String],
      responsibilities: [String],
      qualifications: [String],
      jobType: String,
      location: String,
      salary: String,
    },
    resumeComparison: {
      resumeId: { type: Schema.Types.ObjectId, ref: 'Resume' },
      analysis: {
        matchPercentage: Number,
        matchedSkills: [String],
        missingSkills: [String],
        suggestions: [String],
        overallFeedback: String,
      },
      analyzedAt: Date,
    },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobDescriptionSchema.index({ userId: 1, createdAt: -1 });

export const JobDescription = mongoose.model<IJobDescription>('JobDescription', jobDescriptionSchema);
