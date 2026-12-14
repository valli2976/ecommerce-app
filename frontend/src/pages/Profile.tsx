import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../types';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim() === user.name) return;
    setBusy(true);
    try {
      await updateProfile(name.trim());
      setMsg('Profile updated');
      setError('');
    } catch (err) {
      setError(errMsg(err, 'Could not update profile'));
      setMsg('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-xl font-bold">Profile</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-sm text-gray-500">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-500">Email</label>
          <input className="input bg-gray-50" value={user.email} disabled />
        </div>
        <p className="text-sm text-gray-500">
          Role: <span className="font-medium text-gray-800">{user.role}</span>
          {' · '}
          Member since {new Date(user.createdAt).toLocaleDateString()}
        </p>
        {msg && <p className="text-sm text-green-600">{msg}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn" disabled={busy || name.trim() === user.name}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
