import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Package2, X, Database, Wifi } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar({ searchQuery, onSearchChange, onOpenCart }) {
  const { cartCount, isDemoMode, realtimeStatus } = useStore();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>
              <strong>Preview Demo Mode:</strong> Using local browser storage until{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_URL
              </code>{' '}
              &amp;{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              are added to <code className="font-mono text-[11px]">.env</code>.
            </span>
          </span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm transition group-hover:scale-105">
            <Package2 className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Alpha One
              </span>
              {!isDemoMode && realtimeStatus === 'live' && (
                <span
                  title="Live Supabase inventory sync active"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200"
                >
                  <Wifi className="h-2.5 w-2.5" />
                  Live
                </span>
              )}
            </div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
              Enterprises
            </span>
          </div>
        </Link>

        {/* Search bar (desktop center, mobile full-width row below) */}
        <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1 md:px-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bottles, containers, bags, foil rolls..."
              aria-label="Search packing materials"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Cart Drawer Trigger */}
        <div className="order-2 flex items-center gap-2 md:order-3">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 active:scale-[0.98]"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-400 px-1.5 text-[11px] font-bold text-slate-950 tabular-nums">
                {cartCount > 999 ? '999+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
