import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma/client';

export const categorySchema = z.object({ name: z.string().min(1) });

export const listCategories = async (_req: Request, res: Response) => {
  res.json(await prisma.category.findMany({ orderBy: { name: 'asc' } }));
};

export const createCategory = async (req: Request, res: Response) => {
  res.status(201).json(await prisma.category.create({ data: { name: req.body.name } }));
};

export const updateCategory = async (req: Request, res: Response) => {
  res.json(await prisma.category.update({ where: { id: req.params.id }, data: { name: req.body.name } }));
};

export const deleteCategory = async (req: Request, res: Response) => {
  await prisma.category.delete({ where: { id: req.params.id } });
  res.status(204).end();
};
