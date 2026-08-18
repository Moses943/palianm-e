import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/pallian-logo-gold.png';

export default function Login() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      // error is already surfaced via auth context
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-fmeas-bg px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <img src={logo} alt="Pallian Money Lending" className="w-24 h-24 object-contain mb-4" />
          <h1 className="text-2xl font-bold text-fmeas-goldLight tracking-wide">FMEAS</h1>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Finacle Monitoring, Evaluation &amp; Auditing System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-fmeas-panel border border-fmeas-border rounded-xl p-6 space-y-4 shadow-xl"
        >
          <div>
            <label className="block text-xs text-gray-400 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
              placeholder="you@pallian.co.zm"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-fmeas-panel2 border border-fmeas-border rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-fmeas-gold"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="text-sm text-fmeas-critical bg-fmeas-critical/10 border border-fmeas-critical/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-fmeas-gold text-fmeas-bg font-semibold text-sm hover:bg-fmeas-goldLight transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          "WE GOT YOU" — Pallian Money Lending Limited
        </p>
      </div>
    </div>
  );
}
