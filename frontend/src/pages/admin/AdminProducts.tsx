import { FormEvent, useEffect, useState } from 'react';
import { api } from '../../api/axios';
import { Category, errMsg, money, Paginated, Product } from '../../types';
import Pagination from '../../components/Pagination';

const empty = { name: '', description: '', price: '', stock: '', image: '', categoryId: '' };

export default function AdminProducts() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<Paginated<Product> | null>(null);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = () => api.get('/products', { params: { page, limit: 10 } }).then((r) => setResult(r.data));
  useEffect(() => { load(); }, [page]);
  useEffect(() => { api.get('/categories').then((r) => setCategories(r.data)); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock), image: form.image || null };
      if (editing) await api.put(`/products/${editing}`, body); else await api.post('/products', body);
      setForm(empty); setEditing(null); setError(''); load();
    } catch (err: any) {
      const first = err?.response?.data?.errors?.[0];
      setError(first ? `${first.path}: ${first.message}` : errMsg(err));
    }
  };

  const edit = (p: Product) => {
    setEditing(p.id);
    setForm({ name: p.name, description: p.description, price: String(p.price), stock: String(p.stock), image: p.image ?? '', categoryId: p.categoryId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const del = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); load(); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card grid gap-3 p-4 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">{editing ? 'Edit product' : 'Add product'}</h2>
        {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="input" type="number" step="0.01" min="0" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input className="input" type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
        <input className="input md:col-span-2" placeholder="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <textarea className="input md:col-span-2" rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <div className="flex gap-2 md:col-span-2">
          <button className="btn">{editing ? 'Update' : 'Create'}</button>
          {editing && <button type="button" className="btn-outline" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr><th className="p-3">Name</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {result?.data.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="p-3">{p.name}</td><td>{p.category?.name}</td><td>{money(p.price)}</td><td>{p.stock}</td>
                <td className="space-x-2 p-3 text-right">
                  <button className="btn-outline" onClick={() => edit(p)}>Edit</button>
                  <button className="btn-danger" onClick={() => del(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result && <Pagination page={result.meta.page} totalPages={result.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
