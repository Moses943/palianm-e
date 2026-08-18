import React, { useEffect, useState } from 'react';
import client from '../api/client';

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/roles').then((res) => {
      setRoles(res.data.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-100">Roles &amp; Permissions</h1>
      <p className="text-sm text-gray-500 max-w-2xl">
        These are the 11 roles defined in the system specification. Super Administrator has implicit full
        access. Permission editing UI can be extended here as more modules are added in later phases.
      </p>

      {loading ? (
        <div className="text-gray-500 text-sm">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.id} className="bg-fmeas-panel border border-fmeas-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-gray-100 font-semibold">{r.name}</h3>
                {r.name === 'Super Administrator' && (
                  <span className="text-[10px] uppercase tracking-wider text-fmeas-gold bg-fmeas-gold/10 border border-fmeas-gold/30 rounded-full px-2 py-0.5">
                    Full access
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mb-3">{r.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {r.permissions.length === 0 && r.name !== 'Super Administrator' && (
                  <span className="text-xs text-gray-600">No permissions assigned</span>
                )}
                {r.permissions.map((p) => (
                  <span
                    key={p.id}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-fmeas-panel2 border border-fmeas-border text-gray-400"
                  >
                    {p.code}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
