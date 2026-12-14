import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/axios';
import { Cart } from '../types';
import { useAuth } from './AuthContext';

interface CartCtx {
  cart: Cart | null;
  count: number;
  refresh: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<void>;
  setQty: (productId: string, quantity: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
}

const Ctx = createContext<CartCtx>(null!);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return setCart(null);
    setCart((await api.get('/cart')).data);
  }, [user]);

  useEffect(() => { refresh().catch(() => setCart(null)); }, [refresh]);

  const add = async (productId: string, quantity = 1) => setCart((await api.post('/cart', { productId, quantity })).data);
  const setQty = async (productId: string, quantity: number) =>
    setCart((await api.post('/cart', { productId, quantity, set: true })).data);
  const remove = async (productId: string) => setCart((await api.delete(`/cart/${productId}`)).data);
  const clear = async () => setCart((await api.delete('/cart')).data);

  const count = cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;
  return <Ctx.Provider value={{ cart, count, refresh, add, setQty, remove, clear }}>{children}</Ctx.Provider>;
}
