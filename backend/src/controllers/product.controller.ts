import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';

export const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'name']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const productSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  image: z.string().url().optional().or(z.literal('')).nullable(),
  categoryId: z.string().min(1),
});

const orderByMap: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
  name: { name: 'asc' },
};

export const listProducts = async (req: Request, res: Response) => {
  const { search, category, minPrice, maxPrice, sort, page, limit } = req.query as unknown as z.infer<typeof productQuerySchema>;
  const where: Prisma.ProductWhereInput = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(category && { categoryId: category }),
    ...((minPrice !== undefined || maxPrice !== undefined) && { price: { gte: minPrice, lte: maxPrice } }),
  };
  const [total, data] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: orderByMap[sort] ?? orderByMap.newest,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  res.json({ data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } });
};

export const getProduct = async (req: Request, res: Response) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { category: true } });
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
};

const clean = (b: z.infer<typeof productSchema>) => ({ ...b, image: b.image || null });

export const createProduct = async (req: Request, res: Response) => {
  res.status(201).json(await prisma.product.create({ data: clean(req.body), include: { category: true } }));
};

export const updateProduct = async (req: Request, res: Response) => {
  res.json(await prisma.product.update({ where: { id: req.params.id }, data: clean(req.body), include: { category: true } }));
};

export const deleteProduct = async (req: Request, res: Response) => {
  const used = await prisma.orderItem.count({ where: { productId: req.params.id } });
  if (used > 0) throw new HttpError(409, 'Product appears in past orders; set stock to 0 instead');
  await prisma.product.delete({ where: { id: req.params.id } });
  res.status(204).end();
};
