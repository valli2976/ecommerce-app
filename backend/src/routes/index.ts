import { Router } from 'express';
import { asyncHandler as h } from '../utils/asyncHandler';
import { requireAdmin, requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { authLimiter } from '../middlewares/rateLimit';
import * as auth from '../controllers/auth.controller';
import * as cat from '../controllers/category.controller';
import * as prod from '../controllers/product.controller';
import * as cart from '../controllers/cart.controller';
import * as order from '../controllers/order.controller';

const router = Router();

// Auth (rate-limited)
router.post('/auth/register', authLimiter, validate(auth.registerSchema), h(auth.register));
router.post('/auth/login', authLimiter, validate(auth.loginSchema), h(auth.login));
router.post('/auth/refresh', authLimiter, validate(auth.refreshSchema), h(auth.refresh));
router.get('/auth/me', requireAuth, h(auth.me));
router.patch('/auth/me', requireAuth, validate(auth.updateProfileSchema), h(auth.updateProfile));

// Categories
router.get('/categories', h(cat.listCategories));
router.post('/categories', requireAuth, requireAdmin, validate(cat.categorySchema), h(cat.createCategory));
router.put('/categories/:id', requireAuth, requireAdmin, validate(cat.categorySchema), h(cat.updateCategory));
router.delete('/categories/:id', requireAuth, requireAdmin, h(cat.deleteCategory));

// Products
router.get('/products', validate(prod.productQuerySchema, 'query'), h(prod.listProducts));
router.get('/products/:id', h(prod.getProduct));
router.post('/products', requireAuth, requireAdmin, validate(prod.productSchema), h(prod.createProduct));
router.put('/products/:id', requireAuth, requireAdmin, validate(prod.productSchema), h(prod.updateProduct));
router.delete('/products/:id', requireAuth, requireAdmin, h(prod.deleteProduct));

// Cart
router.get('/cart', requireAuth, h(cart.getCart));
router.post('/cart', requireAuth, validate(cart.cartItemSchema), h(cart.upsertCartItem));
router.delete('/cart', requireAuth, h(cart.clearCart));
router.delete('/cart/:productId', requireAuth, h(cart.removeCartItem));

// Orders
router.post('/orders', requireAuth, h(order.placeOrder));
router.get('/orders', requireAuth, h(order.myOrders));
router.get('/orders/all', requireAuth, requireAdmin, h(order.allOrders));
router.put('/orders/:id/status', requireAuth, requireAdmin, validate(order.statusSchema), h(order.updateOrderStatus));
router.post('/orders/:id/cancel', requireAuth, h(order.cancelOrder));

export default router;
