import { FormEvent, useEffect, useState } from 'react';
import { api } from '../../api/axios';
import { Category, errMsg } from '../../types';

export default function AdminCategories() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/categories').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    try { await api.post('/categories', { name }); setName(''); setError(''); load(); } catch (err) { setError(errMsg(err)); }
  };
  const rename = async (c: Category) => {
    const n = prompt('New name', c.name);
    if (!n || n === c.name) return;
    try { await api.put(`/categories/${c.id}`, { name: n }); load(); } catch (err) { setError(errMsg(err)); }
  };
  const del = async (c: Category) => {
    if (!confirm(`Delete "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c.id}`); load(); } catch (err) { setError(errMsg(err, 'Cannot delete category that has products')); }
  };

  return (
    <div className="max-w-xl space-y-4">
      <form onSubmit={add} className="flex gap-2">
        <input className="input" placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn">Add</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="card divide-y">
        {items.map((c) => (
          <li key={c.id} className="flex items-center justify-between p-3">
            <span>{c.name}</span>
            <span className="space-x-2">
              <button className="btn-outline" onClick={() => rename(c)}>Rename</button>
              <button className="btn-danger" onClick={() => del(c)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
