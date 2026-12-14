import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';
import { verifyAccessToken } from '../utils/jwt';

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new HttpError(401, 'Missing token'));
  try {
    const { id, role } = verifyAccessToken(header.slice(7));
    req.user = { id, role };
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired token'));
  }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') return next(new HttpError(403, 'Admin access required'));
  next();
};
