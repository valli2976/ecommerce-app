import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1),
  set: z.boolean().optional(), // true = set absolute quantity, false/omitted = add to existing
});

const loadCart = async (userId: string) => {
  const cart = await prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: true },
    orderBy: { id: 'asc' },
  });
  const total = items.reduce((s, i) => s + i.quantity * i.product.price, 0);
  return { id: cart.id, items, total: Math.round(total * 100) / 100 };
};

export const getCart = async (req: Request, res: Response) => {
  res.json(await loadCart(req.user!.id));
};

export const upsertCartItem = async (req: Request, res: Response) => {
  const { productId, quantity, set } = req.body;
  const userId = req.user!.id;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new HttpError(404, 'Product not found');
  if (product.stock <= 0) throw new HttpError(400, 'Product is out of stock');

  const cart = await prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });
  const existing = await prisma.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId } } });
  const newQty = set ? quantity : (existing?.quantity ?? 0) + quantity;
  if (newQty > product.stock) throw new HttpError(400, `Only ${product.stock} in stock`);
  if (newQty < 1) throw new HttpError(400, 'Quantity must be at least 1');

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: newQty },
    create: { cartId: cart.id, productId, quantity: newQty },
  });
  res.json(await loadCart(userId));
};

export const removeCartItem = async (req: Request, res: Response) => {
  const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
  if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId: req.params.productId } });
  res.json(await loadCart(req.user!.id));
};

export const clearCart = async (req: Request, res: Response) => {
  const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
  if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  res.json(await loadCart(req.user!.id));
};
