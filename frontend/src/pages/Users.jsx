import React, { useEffect, useState } from 'react';
import client from '../api/client';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', roleId: '' });
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  async function load() {
    setLoading(true);
    const [usersRes, rolesRes] = await Promise.all([client.get('/users'), client.get('/roles')]);
    setUsers(usersRes.data.data);
    setRoles(rolesRes.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await client.post('/users', {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        roleIds: [Number(form.roleId)],
      });
      setForm({ fullName: '', email: '', password: '', roleId: '' });
      setMessage('User created.');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create user.');
    }
  }

  async function toggleActive(user) {
    await client.put(`/users/${user.id}`, { isActive: !user.isActive });
    load();
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-100">Users</h1>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2 max-w-3xl">
        <input
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Full name"
          required
          className="flex-1 min-w-[160px] bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
        />
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="Email"
          required
          className="flex-1 min-w-[180px] bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
        />
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="Temp password (min 8 chars)"
          required
          minLength={8}
          className="w-56 bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
        />
        <select
          value={form.roleId}
          onChange={(e) => setForm({ ...form, roleId: e.target.value })}
          required
          className="bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
        >
          <option value="">Role…</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <button className="px-4 py-2 rounded-md bg-fmeas-gold text-fmeas-bg text-sm font-semibold hover:bg-fmeas-goldLight">
          Create User
        </button>
      </form>
      {error && <div className="text-sm text-fmeas-critical">{error}</div>}
      {message && <div className="text-sm text-fmeas-complete">{message}</div>}

      <div className="bg-fmeas-panel border border-fmeas-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 bg-fmeas-panel2">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Roles</th>
              <th className="px-4 py-3 font-medium">Branch</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-4 text-gray-500" colSpan={6}>Loading…</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t border-fmeas-border">
                  <td className="px-4 py-3 text-gray-200">{u.fullName}</td>
                  <td className="px-4 py-3 text-gray-400">{u.email}</td>
                  <td className="px-4 py-3 text-gray-400">{u.roles?.map((r) => r.name).join(', ')}</td>
                  <td className="px-4 py-3 text-gray-400">{u.branch?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${u.isActive ? 'text-fmeas-complete border-fmeas-complete/40 bg-fmeas-complete/10' : 'text-gray-500 border-fmeas-border'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(u)}
                      className="text-xs px-2 py-1 rounded-md border border-fmeas-border text-gray-300 hover:bg-white/5"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
