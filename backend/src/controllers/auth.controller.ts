import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z.string().min(8).max(100),
});
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
export const refreshSchema = z.object({ refreshToken: z.string().min(1) });
export const updateProfileSchema = z.object({
  name: z.string().min(2).max(80),
});

const publicUser = (u: { id: string; name: string; email: string; role: string; createdAt: Date }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
});

const issueTokens = (u: { id: string; role: 'USER' | 'ADMIN' }) => ({
  accessToken: signAccessToken({ id: u.id, role: u.role }),
  refreshToken: signRefreshToken({ id: u.id, role: u.role }),
});

export const register = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) throw new HttpError(409, 'Email already registered');
  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) },
  });
  res.status(201).json({ user: publicUser(user), ...issueTokens(user) });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Invalid credentials');
  res.json({ user: publicUser(user), ...issueTokens(user) });
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const payload = verifyRefreshToken(req.body.refreshToken);
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) throw new Error('no user');
    res.json(issueTokens(user));
  } catch (e) {
    if (e instanceof jwt.JsonWebTokenError || e instanceof Error) throw new HttpError(401, 'Invalid refresh token');
    throw e;
  }
};

export const me = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user: publicUser(user) });
};

export const updateProfile = async (req: Request, res: Response) => {
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { name: req.body.name },
  });
  res.json({ user: publicUser(user) });
};
