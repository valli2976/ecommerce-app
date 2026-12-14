export type Role = 'USER' | 'ADMIN';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export interface User { id: string; name: string; email: string; role: Role; createdAt: string }
export interface Category { id: string; name: string }
export interface Product {
  id: string; name: string; description: string; price: number; stock: number;
  image: string | null; categoryId: string; category?: Category;
}
export interface CartItem { id: string; productId: string; quantity: number; product: Product }
export interface Cart { id: string; items: CartItem[]; total: number }
export interface OrderItem { id: string; productId: string; quantity: number; price: number; product: Product }
export interface Order {
  id: string; totalAmount: number; status: OrderStatus; createdAt: string;
  items: OrderItem[]; user?: { id: string; name: string; email: string };
}
export interface Paginated<T> { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } }

export const money = (n: number) => `$${n.toFixed(2)}`;
export const errMsg = (e: any, fallback = 'Something went wrong') => e?.response?.data?.message ?? fallback;
