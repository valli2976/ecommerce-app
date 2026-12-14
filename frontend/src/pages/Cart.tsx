import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { errMsg, money } from '../types';

export default function Cart() {
  const { cart, setQty, remove, clear } = useCart();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cart) return <p className="py-20 text-center text-gray-500">Loading…</p>;
  if (cart.items.length === 0)
    return (
      <div className="py-20 text-center text-gray-500">
        <p className="text-lg">Your cart is empty</p>
        <Link to="/" className="mt-2 inline-block text-indigo-600 hover:underline">Browse products</Link>
      </div>
    );

  const change = async (fn: () => Promise<void>) => {
    try { await fn(); setError(''); } catch (e) { setError(errMsg(e)); }
  };

  const clearAll = async () => {
    if (!confirm('Remove all items from cart?')) return;
    setBusy(true);
    try { await clear(); setError(''); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Your cart</h1>
        <button className="btn-outline text-sm" disabled={busy} onClick={clearAll}>Clear cart</button>
      </div>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      <div className="card divide-y">
        {cart.items.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center gap-4 p-4">
            <img src={i.product.image || 'https://placehold.co/80'} alt="" className="h-16 w-16 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <Link to={`/products/${i.productId}`} className="font-medium hover:text-indigo-600">{i.product.name}</Link>
              <p className="text-sm text-gray-500">{money(i.product.price)} each · {i.product.stock} in stock</p>
            </div>
            <input
              type="number"
              min={1}
              max={i.product.stock}
              value={i.quantity}
              className="input w-20"
              onChange={(e) => change(() => setQty(i.productId, Math.max(1, Number(e.target.value))))}
            />
            <p className="w-24 text-right font-medium">{money(i.quantity * i.product.price)}</p>
            <button className="btn-danger" onClick={() => change(() => remove(i.productId))}>Remove</button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-end gap-6">
        <p className="text-lg">Total: <span className="font-bold">{money(cart.total)}</span></p>
        <Link to="/checkout" className="btn">Checkout</Link>
      </div>
    </div>
  );
}
