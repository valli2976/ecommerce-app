import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../types';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await register(form.name, form.email, form.password); navigate('/'); }
    catch (err: any) {
      const first = err?.response?.data?.errors?.[0];
      setError(first ? `${first.path}: ${first.message}` : errMsg(err, 'Registration failed'));
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-bold">Create account</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <input className="input" type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
      <button className="btn w-full" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      <p className="text-sm text-gray-600">Have an account? <Link to="/login" className="text-indigo-600">Login</Link></p>
    </form>
  );
}
