import { Router } from 'express';
import {
  getProfile, updateProfile, changePassword, deleteAccount, uploadAvatar, getUserStats,
} from '../controllers/user.controller';
import { protect } from '../middlewares/auth';
import { uploadAvatar as uploadAvatarMiddleware } from '../middlewares/upload';

const router = Router();
router.use(protect);

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.put('/me/password', changePassword);
router.delete('/me', deleteAccount);
router.post('/me/avatar', uploadAvatarMiddleware, uploadAvatar);
router.get('/me/stats', getUserStats);

export default router;
