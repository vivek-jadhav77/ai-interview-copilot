import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Resume } from '../models/Resume';
import { AppError, AIServiceUnavailableError } from '../middlewares/error';
import { sendSuccess, sendCreated } from '../utils/response';
import { extractTextFromPDF } from '../services/pdf.service';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/storage.service';
import { analyzeResume, buildResumeContext } from '../services/ai.service';
import { logger } from '../utils/logger';

// POST /api/resumes/upload
export const uploadResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) return next(new AppError('No resume file uploaded', 400));
    if (req.file.mimetype !== 'application/pdf') {
      return next(new AppError('Only PDF files are accepted', 400));
    }

    // Extract text from PDF
    const rawText = await extractTextFromPDF(req.file.buffer);

    // Upload to Cloudinary ('auto' lets Cloudinary detect the format — avoids 403 on PDFs)
    const { url, publicId } = await uploadToCloudinary(
      req.file.buffer,
      'ai-interview-copilot/resumes'
    );

    // Create resume record
    const resume = await Resume.create({
      userId: req.user?.userId,
      fileName: req.file.originalname,
      cloudinaryUrl: url,
      cloudinaryPublicId: publicId,
      rawText,
      parsedData: { skills: [], languages: [], frameworks: [], tools: [], education: [], experience: [], projects: [], certifications: [], totalExperienceYears: 0 },
    });

    return sendCreated(res, { resume }, 'Resume uploaded successfully');
  } catch (error) {
    next(error);
  }
};

// POST /api/resumes/:id/analyze
export const analyzeResumeById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user?.userId });
    if (!resume) return next(new AppError('Resume not found', 404));

    let analysis;
    try {
      analysis = await analyzeResume(resume.rawText);
    } catch (aiErr: any) {
      logger.warn({
        service: 'resume.controller',
        operation: 'analyzeResumeById',
        resumeId: req.params.id,
        message: 'AI analysis failed — returning partial resume without analysis',
        error: aiErr?.message,
      });
      // Return the resume as-is without crashing — user can retry analysis later
      return next(
        new AIServiceUnavailableError(
          'AI resume analysis is temporarily unavailable. Your resume was saved. Please try analyzing again later.'
        )
      );
    }

    resume.parsedData = {
      skills: analysis.skills,
      languages: analysis.languages,
      frameworks: analysis.frameworks,
      tools: analysis.tools,
      education: analysis.education,
      experience: analysis.experience,
      projects: analysis.projects,
      certifications: analysis.certifications,
      totalExperienceYears: analysis.totalExperienceYears,
    };
    resume.analysis = {
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingSkills: analysis.missingSkills,
      atsScore: analysis.atsScore,
      suggestions: analysis.suggestions,
      overallFeedback: analysis.overallFeedback,
      keywordDensity: analysis.keywordDensity,
      formatScore: analysis.formatScore,
    };
    resume.isAnalyzed = true;
    await resume.save();

    return sendSuccess(res, { resume }, 'Resume analyzed successfully');
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes
export const getResumes = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resumes = await Resume.find({ userId: req.user?.userId }).sort({ createdAt: -1 });
    return sendSuccess(res, { resumes });
  } catch (error) { next(error); }
};

// GET /api/resumes/:id
export const getResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user?.userId });
    if (!resume) return next(new AppError('Resume not found', 404));
    return sendSuccess(res, { resume });
  } catch (error) { next(error); }
};

// DELETE /api/resumes/:id
export const deleteResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user?.userId });
    if (!resume) return next(new AppError('Resume not found', 404));

    if (resume.cloudinaryPublicId) {
      await deleteFromCloudinary(resume.cloudinaryPublicId);
    }
    await Resume.findByIdAndDelete(resume._id);
    return sendSuccess(res, null, 'Resume deleted');
  } catch (error) { next(error); }
};

// PUT /api/resumes/:id/primary
export const setPrimaryResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Resume.updateMany({ userId: req.user?.userId }, { isPrimary: false });
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      { isPrimary: true },
      { new: true }
    );
    if (!resume) return next(new AppError('Resume not found', 404));
    return sendSuccess(res, { resume }, 'Primary resume updated');
  } catch (error) { next(error); }
};
