import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/axios';
import { useCart } from '../context/CartContext';
import { errMsg, money } from '../types';

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!cart) return <p className="py-20 text-center text-gray-500">Loading…</p>;
  if (cart.items.length === 0) return <p className="py-20 text-center text-gray-500">Nothing to check out. <Link to="/" className="text-indigo-600">Shop now</Link></p>;

  const place = async () => {
    setBusy(true);
    try { await api.post('/orders'); await refresh(); navigate('/orders'); }
    catch (e) { setError(errMsg(e, 'Could not place order')); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Checkout</h1>
      <div className="card divide-y">
        {cart.items.map((i) => (
          <div key={i.id} className="flex justify-between p-3 text-sm">
            <span>{i.product.name} × {i.quantity}</span>
            <span>{money(i.quantity * i.product.price)}</span>
          </div>
        ))}
        <div className="flex justify-between p-3 font-bold"><span>Total</span><span>{money(cart.total)}</span></div>
      </div>
      <p className="mt-3 text-sm text-gray-500">Demo store: no real payment is taken.</p>
      {error && <p className="mt-3 text-red-600">{error}</p>}
      <button className="btn mt-4 w-full" disabled={busy} onClick={place}>{busy ? 'Placing order…' : 'Place order'}</button>
    </div>
  );
}
