import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, Package2, ShieldAlert, Eye, EyeOff } from 'lucide-react';

export default function Login({ isAuthenticated, onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = onLogin(username, password);
    if (result.success) {
      navigate('/admin', { replace: true });
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Storefront
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-700/80 bg-white shadow-2xl">
          <div className="bg-slate-950 px-6 py-6 text-center text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Package2 className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-tight">
              Alpha One Enterprises
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-400">
              Staff &amp; Admin Billing POS Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-7">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Staff Username
              </label>
              <input
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password / PIN
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 active:scale-[0.99]"
            >
              <Lock className="h-4 w-4" />
              Sign In to Billing POS
            </button>

            {/* Helpful Demo Hint */}
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-2.5 text-center text-[11px] text-emerald-900">
              Demo credentials:{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-emerald-800 border border-emerald-200">
                admin
              </code>{' '}
              /{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-emerald-800 border border-emerald-200">
                1234
              </code>
              <span className="mt-1 block text-[10px] text-emerald-700">
                Login stays saved on this device &amp; inside the installed PWA.
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
