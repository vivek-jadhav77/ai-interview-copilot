import mongoose, { Document, Schema } from 'mongoose';

export interface IResumeParsedData {
  skills: string[];
  languages: string[];
  frameworks: string[];
  tools: string[];
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    year: string;
  }>;
  experience: Array<{
    company: string;
    role: string;
    duration: string;
    description: string;
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies: string[];
  }>;
  certifications: string[];
  totalExperienceYears: number;
}

export interface IResumeAnalysis {
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  atsScore: number;
  suggestions: string[];
  overallFeedback: string;
  keywordDensity: number;
  formatScore: number;
}

export interface IResume extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  fileName: string;
  cloudinaryUrl: string;
  cloudinaryPublicId: string;
  rawText: string;
  parsedData: IResumeParsedData;
  analysis?: IResumeAnalysis;
  isAnalyzed: boolean;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, required: true },
    cloudinaryUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    rawText: { type: String, required: true },
    parsedData: {
      skills: [String],
      languages: [String],
      frameworks: [String],
      tools: [String],
      education: [{
        institution: String,
        degree: String,
        field: String,
        year: String,
      }],
      experience: [{
        company: String,
        role: String,
        duration: String,
        description: String,
      }],
      projects: [{
        name: String,
        description: String,
        technologies: [String],
      }],
      certifications: [String],
      totalExperienceYears: { type: Number, default: 0 },
    },
    analysis: {
      strengths: [String],
      weaknesses: [String],
      missingSkills: [String],
      atsScore: { type: Number, min: 0, max: 100 },
      suggestions: [String],
      overallFeedback: String,
      keywordDensity: Number,
      formatScore: Number,
    },
    isAnalyzed: { type: Boolean, default: false },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, createdAt: -1 });

export const Resume = mongoose.model<IResume>('Resume', resumeSchema);
