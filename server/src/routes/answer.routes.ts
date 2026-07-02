import { Router } from 'express';
import { protect } from '../middlewares/auth';
import { Answer } from '../models/Answer';
import { AuthRequest } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(protect);

// Autosave answer
router.put('/:id/autosave', async (req: AuthRequest, res, next) => {
  try {
    const answer = await Answer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      { textAnswer: req.body.textAnswer, $inc: { autosaveCount: 1 } },
      { new: true }
    );
    return sendSuccess(res, { answer }, 'Autosaved');
  } catch (error) { next(error); }
});

export default router;
