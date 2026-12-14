import { useEffect, useState } from 'react';
import { api } from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { errMsg, money, Order, ORDER_STATUSES, OrderStatus } from '../../types';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  const load = () => api.get('/orders/all').then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: OrderStatus) => {
    try { await api.put(`/orders/${id}/status`, { status }); load(); } catch (e) { setError(errMsg(e)); }
  };

  if (!orders) return <p className="text-gray-500">Loading…</p>;
  return (
    <div className="card overflow-x-auto">
      {error && <p className="p-3 text-red-600">{error}</p>}
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-gray-50"><tr><th className="p-3">Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b align-top last:border-0">
              <td className="p-3 font-mono">#{o.id.slice(-8)}</td>
              <td>{o.user?.name}<br /><span className="text-xs text-gray-500">{o.user?.email}</span></td>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              <td>{o.items.map((i) => <div key={i.id}>{i.product.name} × {i.quantity}</div>)}</td>
              <td>{money(o.totalAmount)}</td>
              <td className="space-y-1 p-3">
                <StatusBadge status={o.status} /><br />
                <select className="input py-1" value={o.status} onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}>
                  {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
