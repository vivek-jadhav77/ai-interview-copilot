import { Router } from 'express';
import { getStats, getUsers, getAdminInterviews } from '../controllers/admin.controller';
import { protect, restrictTo } from '../middlewares/auth';

const router = Router();
router.use(protect, restrictTo('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/interviews', getAdminInterviews);

export default router;
