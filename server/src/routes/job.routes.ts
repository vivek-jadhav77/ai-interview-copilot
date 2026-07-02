import { Router } from 'express';
import { createJob, getJobs, getJob, deleteJob, analyzeJob, compareWithResume } from '../controllers/job.controller';
import { protect } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();
router.use(protect);

router.post('/', upload.single('jdFile'), createJob);
router.get('/', getJobs);
router.get('/:id', getJob);
router.delete('/:id', deleteJob);
router.post('/:id/analyze', analyzeJob);
router.post('/:id/compare/:resumeId', compareWithResume);

export default router;
