import { Request, Response } from 'express';
import { OrderStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';

export const statusSchema = z.object({ status: z.nativeEnum(OrderStatus) });

const include = { items: { include: { product: true } } };

export const placeOrder = async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({ where: { userId }, include: { items: { include: { product: true } } } });
    if (!cart || cart.items.length === 0) throw new HttpError(400, 'Cart is empty');

    let total = 0;
    for (const item of cart.items) {
      // conditional decrement guards against overselling under concurrency
      const { count } = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (count === 0) throw new HttpError(400, `Insufficient stock for "${item.product.name}"`);
      total += item.quantity * item.product.price;
    }

    const created = await tx.order.create({
      data: {
        userId,
        totalAmount: Math.round(total * 100) / 100,
        items: { create: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.product.price })) },
      },
      include,
    });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return created;
  });
  res.status(201).json(order);
};

export const myOrders = async (req: Request, res: Response) => {
  res.json(await prisma.order.findMany({ where: { userId: req.user!.id }, include, orderBy: { createdAt: 'desc' } }));
};

export const allOrders = async (_req: Request, res: Response) => {
  res.json(
    await prisma.order.findMany({
      include: { ...include, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  );
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  res.json(await prisma.order.update({ where: { id: req.params.id }, data: { status: req.body.status }, include }));
};

/** User can cancel their own PENDING order; stock is restored */
export const cancelOrder = async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const order = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!existing) throw new HttpError(404, 'Order not found');
    if (existing.userId !== userId) throw new HttpError(403, 'Not your order');
    if (existing.status !== 'PENDING') throw new HttpError(400, 'Only pending orders can be cancelled');

    for (const item of existing.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    return tx.order.update({
      where: { id: existing.id },
      data: { status: 'CANCELLED' },
      include,
    });
  });
  res.json(order);
};
