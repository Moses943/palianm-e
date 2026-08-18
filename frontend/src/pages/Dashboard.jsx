import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-fmeas-panel border border-fmeas-border rounded-xl p-5">
      <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">{label}</div>
      <div className={`text-3xl font-bold ${accent || 'text-gray-100'}`}>{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const [provinces, setProvinces] = useState([]);
  const [branches, setBranches] = useState([]);
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [provRes, branchRes] = await Promise.all([
          client.get('/provinces'),
          client.get('/branches'),
        ]);
        setProvinces(provRes.data.data);
        setBranches(branchRes.data.data);

        if (hasRole('Super Administrator')) {
          const usersRes = await client.get('/users');
          setUserCount(usersRes.data.data.length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="text-gray-400 text-sm">
        Welcome back, <span className="text-gray-200 font-medium">{user?.fullName}</span> — {user?.roles?.join(', ')}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Provinces" value={loading ? '—' : provinces.length} sub="Active reporting provinces" />
        <StatCard label="Branches" value={loading ? '—' : branches.length} sub="With active branch codes" />
        {userCount !== null && <StatCard label="System Users" value={userCount} sub="Across all roles" />}
        <StatCard label="Your Roles" value={user?.roles?.length || 0} sub={user?.roles?.join(', ')} />
      </div>

      <div className="bg-fmeas-panel border border-fmeas-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-200">M&E Completion Overview</h2>
          <span className="text-[10px] uppercase tracking-wider text-fmeas-gold bg-fmeas-gold/10 border border-fmeas-gold/30 rounded-full px-2 py-0.5">
            Activates in Phase 2–3
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center py-6 rounded-lg bg-fmeas-panel2 border border-fmeas-border">
            <div className="text-3xl font-bold text-fmeas-complete">—%</div>
            <div className="text-xs text-gray-500 mt-1">Complete</div>
          </div>
          <div className="text-center py-6 rounded-lg bg-fmeas-panel2 border border-fmeas-border">
            <div className="text-3xl font-bold text-fmeas-incomplete">—%</div>
            <div className="text-xs text-gray-500 mt-1">Incomplete</div>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          This card will populate once the M&E upload &amp; validation engine (Phase 2) and dashboard graphs
          (Phase 3) are built, per your build order.
        </p>
      </div>

      <div className="bg-fmeas-panel border border-fmeas-border rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-200 mb-4">Provinces</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-fmeas-border">
                <th className="pb-2 font-medium">Province</th>
                <th className="pb-2 font-medium">Branches</th>
              </tr>
            </thead>
            <tbody>
              {provinces.map((p) => (
                <tr key={p.id} className="border-b border-fmeas-border/50">
                  <td className="py-2 text-gray-200">{p.name}</td>
                  <td className="py-2 text-gray-400">{p.branchCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
