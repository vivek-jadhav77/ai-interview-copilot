import { Router } from 'express';
import { protect } from '../middlewares/auth';
import { AuthRequest } from '../middlewares/auth';
import { Interview } from '../models/Interview';
import { Question } from '../models/Question';
import { Report } from '../models/Report';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(protect);

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      return sendSuccess(res, { interviews: [], questions: [], reports: [] });
    }
    const userId = req.user?.userId;
    const regex = { $regex: q, $options: 'i' };

    const [interviews, questions, reports] = await Promise.all([
      Interview.find({ userId, title: regex }).select('title type status difficulty createdAt').limit(5),
      Question.find({ userId, text: regex }).select('text topic difficulty').limit(5),
      Report.find({ userId })
        .populate({ path: 'interviewId', match: { title: regex }, select: 'title type' })
        .limit(5),
    ]);

    return sendSuccess(res, {
      interviews,
      questions,
      reports: reports.filter(r => r.interviewId),
    });
  } catch (error) { next(error); }
});

export default router;
