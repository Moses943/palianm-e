import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';

export default function Branches() {
  const { hasRole } = useAuth();
  const canManage = hasRole('Super Administrator', 'Compliance Officer');
  const [branches, setBranches] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', provinceId: '', code: '' });
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    const [branchRes, provRes] = await Promise.all([client.get('/branches'), client.get('/provinces')]);
    setBranches(branchRes.data.data);
    setProvinces(provRes.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await client.post('/branches', { ...form, provinceId: Number(form.provinceId) });
      setForm({ name: '', provinceId: '', code: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create branch.');
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-100">Branches</h1>

      {canManage && (
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 max-w-2xl">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Branch name"
            required
            className="flex-1 min-w-[160px] bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
          />
          <select
            value={form.provinceId}
            onChange={(e) => setForm({ ...form, provinceId: e.target.value })}
            required
            className="bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
          >
            <option value="">Province…</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="Branch code (e.g. KIT004)"
            required
            className="w-48 bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
          />
          <button className="px-4 py-2 rounded-md bg-fmeas-gold text-fmeas-bg text-sm font-semibold hover:bg-fmeas-goldLight">
            Add
          </button>
        </form>
      )}
      {error && <div className="text-sm text-fmeas-critical">{error}</div>}

      <div className="bg-fmeas-panel border border-fmeas-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 bg-fmeas-panel2">
              <th className="px-4 py-3 font-medium">Branch</th>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Province</th>
              <th className="px-4 py-3 font-medium">Users</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-4 text-gray-500" colSpan={5}>Loading…</td></tr>
            ) : (
              branches.map((b) => (
                <tr key={b.id} className="border-t border-fmeas-border">
                  <td className="px-4 py-3 text-gray-200">{b.name}</td>
                  <td className="px-4 py-3 text-fmeas-goldLight font-mono">{b.branchCode?.code}</td>
                  <td className="px-4 py-3 text-gray-400">{b.province?.name}</td>
                  <td className="px-4 py-3 text-gray-400">{b.userCount}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${b.isActive ? 'text-fmeas-complete border-fmeas-complete/40 bg-fmeas-complete/10' : 'text-gray-500 border-fmeas-border'}`}>
                      {b.isActive ? 'Active' : 'Inactive'}
                    </span>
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
