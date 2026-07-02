import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import { User } from '../models/User';
import { AppError } from './error';

export interface AuthRequest extends Request {
  user?: JwtPayload & { _id: string };
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    // Check Authorization header
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Fallback: check cookie
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError('Authentication required. Please login.', 401));
    }

    const decoded = verifyAccessToken(token);

    // Verify user still exists in DB
    const user = await User.findById(decoded.userId).select('_id email role');
    if (!user) {
      return next(new AppError('User no longer exists.', 401));
    }

    req.user = { ...decoded, _id: decoded.userId };
    next();
  } catch (error) {
    next(new AppError('Invalid or expired token. Please login again.', 401));
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
};
