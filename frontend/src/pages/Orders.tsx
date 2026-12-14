import { useEffect, useState } from 'react';
import { api } from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { errMsg, money, Order } from '../types';

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = () => api.get('/orders').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id: string) => {
    if (!confirm('Cancel this order? Stock will be restored.')) return;
    setCancelling(id);
    try {
      await api.post(`/orders/${id}/cancel`);
      setError('');
      await load();
    } catch (e) {
      setError(errMsg(e, 'Could not cancel order'));
    } finally {
      setCancelling(null);
    }
  };

  if (!orders && !error) return <p className="py-20 text-center text-gray-500">Loading…</p>;
  if (error && !orders) return <p className="py-20 text-center text-red-600">{error}</p>;
  if (orders && orders.length === 0)
    return (
      <div className="py-20 text-center text-gray-500">
        <p className="text-lg">No orders yet</p>
        <p className="mt-1 text-sm">Place an order from the cart to see it here.</p>
      </div>
    );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Order history</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {orders?.map((o) => (
        <div key={o.id} className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-mono text-gray-500">#{o.id.slice(-8)}</span>
            <span>{new Date(o.createdAt).toLocaleString()}</span>
            <StatusBadge status={o.status} />
            <span className="font-bold">{money(o.totalAmount)}</span>
          </div>
          <ul className="mt-3 space-y-1 text-sm text-gray-700">
            {o.items.map((i) => (
              <li key={i.id}>
                {i.product.name} × {i.quantity} — {money(i.price)} each
              </li>
            ))}
          </ul>
          {o.status === 'PENDING' && (
            <div className="mt-3 border-t pt-3">
              <button
                className="btn-outline text-sm text-red-700 hover:bg-red-50"
                disabled={cancelling === o.id}
                onClick={() => cancel(o.id)}
              >
                {cancelling === o.id ? 'Cancelling…' : 'Cancel order'}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
