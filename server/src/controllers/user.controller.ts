import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { AppError } from '../middlewares/error';
import { sendSuccess } from '../utils/response';
import { uploadToCloudinary } from '../services/storage.service';

// GET /api/users/me
export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) return next(new AppError('User not found', 404));
    return sendSuccess(res, { user });
  } catch (error) { next(error); }
};

// PUT /api/users/me
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, settings } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user?.userId,
      { ...(name && { name }), ...(settings && { settings }) },
      { new: true, runValidators: true }
    );
    if (!user) return next(new AppError('User not found', 404));
    return sendSuccess(res, { user }, 'Profile updated');
  } catch (error) { next(error); }
};

// PUT /api/users/me/password
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user?.userId).select('+password');
    if (!user) return next(new AppError('User not found', 404));

    if (!(await user.comparePassword(currentPassword))) {
      return next(new AppError('Current password is incorrect', 401));
    }

    user.password = newPassword;
    await user.save();
    return sendSuccess(res, null, 'Password changed successfully');
  } catch (error) { next(error); }
};

// DELETE /api/users/me
export const deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user?.userId).select('+password');
    if (!user) return next(new AppError('User not found', 404));

    if (!(await user.comparePassword(password))) {
      return next(new AppError('Incorrect password', 401));
    }

    await User.findByIdAndDelete(req.user?.userId);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return sendSuccess(res, null, 'Account deleted successfully');
  } catch (error) { next(error); }
};

// POST /api/users/me/avatar
export const uploadAvatar = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) return next(new AppError('No file uploaded', 400));
    const { url } = await uploadToCloudinary(
      req.file.buffer,
      'ai-interview-copilot/avatars',
      `avatar-${req.user?.userId}`,
      'image'
    );
    const user = await User.findByIdAndUpdate(req.user?.userId, { avatar: url }, { new: true });
    return sendSuccess(res, { user }, 'Avatar updated');
  } catch (error) { next(error); }
};

// GET /api/users/me/stats
export const getUserStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const interviews = await Interview.find({ userId, status: 'completed' });
    
    const totalInterviews = interviews.length;
    const averageScore = totalInterviews > 0
      ? Math.round(interviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / totalInterviews)
      : 0;
    
    // Weekly data (last 7 interviews)
    const recent = interviews.slice(-7).map(i => ({
      date: i.completedAt,
      score: i.overallScore,
      type: i.type,
    }));

    // Performance by type
    const byType: Record<string, { total: number; count: number }> = {};
    interviews.forEach(i => {
      if (!byType[i.type]) byType[i.type] = { total: 0, count: 0 };
      byType[i.type].total += i.overallScore || 0;
      byType[i.type].count += 1;
    });

    const typePerformance = Object.entries(byType).map(([type, data]) => ({
      type,
      averageScore: Math.round(data.total / data.count),
      count: data.count,
    }));

    const user = await User.findById(userId);

    return sendSuccess(res, {
      totalInterviews,
      averageScore,
      streak: user?.streak || 0,
      badges: user?.badges || [],
      recent,
      typePerformance,
    });
  } catch (error) { next(error); }
};
