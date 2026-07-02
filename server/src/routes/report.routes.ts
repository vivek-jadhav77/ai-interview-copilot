import { Router } from 'express';
import { protect } from '../middlewares/auth';
import { Report } from '../models/Report';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middlewares/error';
import { AuthRequest } from '../middlewares/auth';

const router = Router();
router.use(protect);

router.get('/:interviewId', async (req: AuthRequest, res, next) => {
  try {
    const report = await Report.findOne({
      interviewId: req.params.interviewId,
      userId: req.user?.userId,
    }).populate('interviewId', 'title type difficulty mode completedAt');
    if (!report) return next(new AppError('Report not found — please generate one first', 404));
    return sendSuccess(res, { report });
  } catch (error) { next(error); }
});

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user?.userId })
      .populate('interviewId', 'title type difficulty')
      .sort({ generatedAt: -1 })
      .limit(20);
    return sendSuccess(res, { reports });
  } catch (error) { next(error); }
});

export default router;
