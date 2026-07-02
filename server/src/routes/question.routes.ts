import { Router } from 'express';
import { protect } from '../middlewares/auth';
import { Question } from '../models/Question';
import { AuthRequest } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(protect);

router.get('/:interviewId', async (req: AuthRequest, res, next) => {
  try {
    const questions = await Question.find({ interviewId: req.params.interviewId, userId: req.user?.userId }).sort({ order: 1 });
    return sendSuccess(res, { questions });
  } catch (error) { next(error); }
});

router.patch('/:id/bookmark', async (req: AuthRequest, res, next) => {
  try {
    const question = await Question.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      [{ $set: { isBookmarked: { $not: '$isBookmarked' } } }],
      { new: true }
    );
    return sendSuccess(res, { question }, 'Bookmark toggled');
  } catch (error) { next(error); }
});

export default router;
