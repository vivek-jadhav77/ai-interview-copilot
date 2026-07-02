import { Router } from 'express';
import { protect } from '../middlewares/auth';
import { Feedback } from '../models/Feedback';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middlewares/error';
import { AuthRequest } from '../middlewares/auth';

const router = Router();
router.use(protect);

// GET /api/feedback/:interviewId
router.get('/:interviewId', async (req: AuthRequest, res, next) => {
  try {
    const feedbacks = await Feedback.find({ interviewId: req.params.interviewId, userId: req.user?.userId })
      .populate('questionId', 'text order topic')
      .sort({ createdAt: 1 });
    return sendSuccess(res, { feedbacks });
  } catch (error) { next(error); }
});

// GET /api/feedback/answer/:answerId
router.get('/answer/:answerId', async (req: AuthRequest, res, next) => {
  try {
    const feedback = await Feedback.findOne({ answerId: req.params.answerId, userId: req.user?.userId });
    if (!feedback) return next(new AppError('Feedback not found', 404));
    return sendSuccess(res, { feedback });
  } catch (error) { next(error); }
});

export default router;
