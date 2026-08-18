import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function TopNav({ title }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-fmeas-bg/80 backdrop-blur border-b border-fmeas-border">
      <h1 className="text-xl font-semibold text-gray-100">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-400">{user?.email}</span>
        <button
          onClick={logout}
          className="text-sm px-3 py-1.5 rounded-md border border-fmeas-border text-gray-300 hover:bg-white/5 transition-colors"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
