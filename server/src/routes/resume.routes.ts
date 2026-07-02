import { Router } from 'express';
import {
  uploadResume as uploadResumeController,
  analyzeResumeById,
  getResumes,
  getResume,
  deleteResume,
  setPrimaryResume,
} from '../controllers/resume.controller';
import { protect } from '../middlewares/auth';
import { uploadResume as uploadResumeMiddleware } from '../middlewares/upload';

const router = Router();
router.use(protect);

router.post('/upload', uploadResumeMiddleware, uploadResumeController);
router.get('/', getResumes);
router.get('/:id', getResume);
router.delete('/:id', deleteResume);
router.post('/:id/analyze', analyzeResumeById);
router.put('/:id/primary', setPrimaryResume);

export default router;
