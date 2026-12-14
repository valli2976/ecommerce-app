import jwt from 'jsonwebtoken';
import { config } from '../config';

export type TokenPayload = { id: string; role: 'USER' | 'ADMIN' };

export const signAccessToken = (p: TokenPayload) =>
  jwt.sign(p, config.accessSecret, { expiresIn: '15m' });

export const signRefreshToken = (p: TokenPayload) =>
  jwt.sign(p, config.refreshSecret, { expiresIn: '7d' });

export const verifyAccessToken = (t: string) => jwt.verify(t, config.accessSecret) as TokenPayload;
export const verifyRefreshToken = (t: string) => jwt.verify(t, config.refreshSecret) as TokenPayload;
