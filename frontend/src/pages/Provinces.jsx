import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';

export default function Provinces() {
  const { hasRole } = useAuth();
  const canManage = hasRole('Super Administrator', 'Compliance Officer');
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    const res = await client.get('/provinces');
    setProvinces(res.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await client.post('/provinces', { name: newName });
      setNewName('');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create province.');
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-100">Provinces</h1>

      {canManage && (
        <form onSubmit={handleAdd} className="flex gap-2 max-w-md">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New province name"
            required
            className="flex-1 bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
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
              <th className="px-4 py-3 font-medium">Province</th>
              <th className="px-4 py-3 font-medium">Branches</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-4 text-gray-500" colSpan={3}>Loading…</td></tr>
            ) : (
              provinces.map((p) => (
                <tr key={p.id} className="border-t border-fmeas-border">
                  <td className="px-4 py-3 text-gray-200">{p.name}</td>
                  <td className="px-4 py-3 text-gray-400">{p.branchCount}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${p.isActive ? 'text-fmeas-complete border-fmeas-complete/40 bg-fmeas-complete/10' : 'text-gray-500 border-fmeas-border'}`}>
                      {p.isActive ? 'Active' : 'Inactive'}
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
