import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { JobDescription } from '../models/JobDescription';
import { Resume } from '../models/Resume';
import { AppError } from '../middlewares/error';
import { sendSuccess, sendCreated } from '../utils/response';
import { parseJobDescription, compareResumeToJD } from '../services/ai.service';
import { extractTextFromPDF } from '../services/pdf.service';

// POST /api/jobs
export const createJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let rawText = req.body.rawText;

    // Handle JD from PDF upload
    if (req.file) {
      rawText = await extractTextFromPDF(req.file.buffer);
    }

    if (!rawText) return next(new AppError('Job description text or PDF is required', 400));

    const job = await JobDescription.create({
      userId: req.user?.userId,
      title: req.body.title || 'Untitled Position',
      company: req.body.company,
      rawText,
    });

    // Auto-parse in background (non-blocking)
    parseJobDescription(rawText).then(async (parsedData) => {
      await JobDescription.findByIdAndUpdate(job._id, { parsedData });
    }).catch(() => {});

    return sendCreated(res, { job }, 'Job description saved');
  } catch (error) { next(error); }
};

// GET /api/jobs
export const getJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const jobs = await JobDescription.find({ userId: req.user?.userId }).sort({ createdAt: -1 });
    return sendSuccess(res, { jobs });
  } catch (error) { next(error); }
};

// GET /api/jobs/:id
export const getJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await JobDescription.findOne({ _id: req.params.id, userId: req.user?.userId });
    if (!job) return next(new AppError('Job description not found', 404));
    return sendSuccess(res, { job });
  } catch (error) { next(error); }
};

// DELETE /api/jobs/:id
export const deleteJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await JobDescription.findOneAndDelete({ _id: req.params.id, userId: req.user?.userId });
    if (!job) return next(new AppError('Job description not found', 404));
    return sendSuccess(res, null, 'Job description deleted');
  } catch (error) { next(error); }
};

// POST /api/jobs/:id/analyze
export const analyzeJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await JobDescription.findOne({ _id: req.params.id, userId: req.user?.userId });
    if (!job) return next(new AppError('Job description not found', 404));

    const parsedData = await parseJobDescription(job.rawText);
    await JobDescription.findByIdAndUpdate(job._id, { parsedData });
    return sendSuccess(res, { parsedData }, 'Job description analyzed');
  } catch (error) { next(error); }
};

// POST /api/jobs/:id/compare/:resumeId
export const compareWithResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [job, resume] = await Promise.all([
      JobDescription.findOne({ _id: req.params.id, userId: req.user?.userId }),
      Resume.findOne({ _id: req.params.resumeId, userId: req.user?.userId }),
    ]);

    if (!job) return next(new AppError('Job description not found', 404));
    if (!resume) return next(new AppError('Resume not found', 404));

    const analysis = await compareResumeToJD(resume.rawText, job.rawText);

    await JobDescription.findByIdAndUpdate(job._id, {
      resumeComparison: { resumeId: resume._id, analysis, analyzedAt: new Date() },
    });

    return sendSuccess(res, { analysis }, 'Comparison complete');
  } catch (error) { next(error); }
};
