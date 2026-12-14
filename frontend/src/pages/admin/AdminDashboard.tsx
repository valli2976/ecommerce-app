import { useState } from 'react';
import AdminCategories from './AdminCategories';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';

const tabs = ['Products', 'Categories', 'Orders'] as const;

export default function AdminDashboard() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Products');
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Admin dashboard</h1>
      <div className="mb-6 flex gap-2 border-b">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500'}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Products' && <AdminProducts />}
      {tab === 'Categories' && <AdminCategories />}
      {tab === 'Orders' && <AdminOrders />}
    </div>
  );
}
