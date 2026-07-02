import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { Report } from '../models/Report';
import { Resume } from '../models/Resume';
import { sendSuccess } from '../utils/response';

// GET /api/admin/stats
export const getStats = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [totalUsers, totalInterviews, completedInterviews, totalResumes] = await Promise.all([
      User.countDocuments(),
      Interview.countDocuments(),
      Interview.countDocuments({ status: 'completed' }),
      Resume.countDocuments(),
    ]);

    // Score distribution
    const scoreData = await Interview.aggregate([
      { $match: { status: 'completed', overallScore: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: '$overallScore' }, min: { $min: '$overallScore' }, max: { $max: '$overallScore' } } },
    ]);

    // Interviews per day (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dailyActivity = await Interview.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return sendSuccess(res, {
      totalUsers,
      totalInterviews,
      completedInterviews,
      totalResumes,
      scoreStats: scoreData[0] || { avg: 0, min: 0, max: 0 },
      dailyActivity,
    });
  } catch (error) { next(error); }
};

// GET /api/admin/users
export const getUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query: any = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).select('-password -refreshToken'),
      User.countDocuments(query),
    ]);
    return sendSuccess(res, { users }, 'Users fetched', 200, {
      total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) { next(error); }
};

// GET /api/admin/interviews
export const getAdminInterviews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [interviews, total] = await Promise.all([
      Interview.find().sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('userId', 'name email'),
      Interview.countDocuments(),
    ]);
    return sendSuccess(res, { interviews }, 'Interviews fetched', 200, {
      total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) { next(error); }
};
