import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/pallian-logo-gold.png';

// Phase 1 wires up Dashboard, Provinces, Branches, Users & Roles, Administration.
// Later phases will activate the remaining greyed-out menu items below.
const LIVE_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/provinces', label: 'Provinces' },
  { to: '/branches', label: 'Branches' },
  { to: '/users', label: 'Users', roles: ['Super Administrator'] },
  { to: '/roles', label: 'Roles & Permissions', roles: ['Super Administrator'] },
];

const UPCOMING_ITEMS = [
  'M&E Monitoring',
  'Loan Records',
  'Finacle Monitoring',
  'Accounts',
  'Auditing',
  'Reports',
  'Notifications',
];

export default function Sidebar() {
  const { user, hasRole } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-fmeas-panel border-r border-fmeas-border flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-fmeas-border">
        <img src={logo} alt="Pallian" className="w-10 h-10 object-contain" />
        <div>
          <div className="text-fmeas-goldLight font-bold leading-tight tracking-wide">FMEAS</div>
          <div className="text-[10px] text-gray-400 leading-tight">Monitoring · Evaluation · Audit</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {LIVE_ITEMS.filter((item) => !item.roles || hasRole(...item.roles)).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-fmeas-gold/15 text-fmeas-goldLight border border-fmeas-gold/40'
                  : 'text-gray-300 hover:bg-white/5'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}

        <div className="pt-4 mt-4 border-t border-fmeas-border">
          <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-gray-500">
            Coming in later phases
          </div>
          {UPCOMING_ITEMS.map((label) => (
            <div
              key={label}
              title="Enabled in a later development phase"
              className="px-3 py-2 rounded-md text-sm text-gray-600 cursor-not-allowed select-none"
            >
              {label}
            </div>
          ))}
        </div>
      </nav>

      {user && (
        <div className="px-4 py-4 border-t border-fmeas-border">
          <div className="text-sm font-medium text-gray-100 truncate">{user.fullName}</div>
          <div className="text-xs text-fmeas-goldLight truncate">{user.roles?.join(', ')}</div>
        </div>
      )}
    </aside>
  );
}
