import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw createError('No token provided', 401);
    }

    // In production, verify JWT token
    // For now, we'll use a mock implementation
    if (token === 'mock-jwt-token') {
      req.user = {
        id: 'mock-user-id',
        email: 'mock@example.com'
      };
      next();
    } else {
      throw createError('Invalid token', 401);
    }
  } catch (error) {
    next(error);
  }
};