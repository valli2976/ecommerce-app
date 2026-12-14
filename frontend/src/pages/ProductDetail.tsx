import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { errMsg, money, Product } from '../types';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`).then((r) => setProduct(r.data)).catch((e) => setError(errMsg(e, 'Product not found')));
  }, [id]);

  if (error && !product) return <p className="py-20 text-center text-red-600">{error}</p>;
  if (!product) return <p className="py-20 text-center text-gray-500">Loading…</p>;

  const addToCart = async () => {
    if (!user) return navigate('/login', { state: { from: `/products/${id}` } });
    setBusy(true);
    try {
      await add(product.id, qty);
      setMsg(`Added ${qty} to cart`);
      setError('');
    } catch (e) {
      setMsg('');
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="card grid gap-6 p-6 md:grid-cols-2">
      <img
        src={product.image || 'https://placehold.co/600x400?text=No+image'}
        alt={product.name}
        className="w-full rounded-md bg-white object-contain"
      />
      <div className="space-y-4">
        <p className="text-sm text-gray-500">{product.category?.name}</p>
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-2xl font-semibold text-indigo-600">{money(product.price)}</p>
        <p className="text-gray-700">{product.description}</p>
        <p className={product.stock > 0 ? (lowStock ? 'text-amber-600' : 'text-green-600') : 'text-red-600'}>
          {product.stock > 0
            ? lowStock
              ? `Only ${product.stock} left in stock`
              : `${product.stock} in stock`
            : 'Out of stock'}
        </p>
        {product.stock > 0 && (
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Math.min(product.stock, Math.max(1, Number(e.target.value))))}
              className="input w-24"
            />
            <button className="btn" disabled={busy} onClick={addToCart}>
              {busy ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
        )}
        {msg && <p className="text-green-600">{msg}</p>}
        {error && <p className="text-red-600">{error}</p>}
      </div>
    </div>
  );
}
