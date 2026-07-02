import { Router } from 'express';
import { signup, login, logout, refreshToken, forgotPassword, resetPassword, getMe } from '../controllers/auth.controller';
import { protect } from '../middlewares/auth';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', protect, logout);
router.post('/refresh', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);

export default router;
