import { Router } from 'express';
import {
  createInterview,
  submitAnswer,
  getInterviews,
  getInterview,
  deleteInterview,
  generateReport,
} from '../controllers/interview.controller';
import { protect } from '../middlewares/auth';

const router = Router();
router.use(protect);

router.post('/', createInterview);
router.get('/', getInterviews);
router.get('/:id', getInterview);
router.delete('/:id', deleteInterview);
router.post('/:id/answer', submitAnswer);
router.post('/:id/report', generateReport);

export default router;
