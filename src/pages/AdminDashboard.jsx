import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package2,
  ArrowLeft,
  Download,
  FileSpreadsheet,
  LogOut,
  Calculator,
  Boxes,
  ClipboardList,
  Wifi,
  Database,
  RefreshCw,
  RotateCcw,
  IndianRupee,
  Globe,
  Store,
  AlertTriangle,
  Share,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { exportBusinessReportToExcel } from '../lib/excelExport';
import { formatINRCompact } from '../lib/formatters';
import PosTab from '../components/admin/PosTab';
import InventoryTab from '../components/admin/InventoryTab';
import OrdersTab from '../components/admin/OrdersTab';
import InvoiceModal from '../components/InvoiceModal';

export default function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();
  const {
    products,
    orders,
    realtimeStatus,
    isDemoMode,
    refreshAll,
    resetDemoData,
    pushToast,
  } = useStore();
  const { isInstalled, isIOS, promptInstall } = usePWAInstall();

  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'inventory' | 'orders'
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const onlineCount = orders.filter((o) => o.source === 'online').length;
    const posCount = orders.filter((o) => o.source === 'pos_billing').length;
    const lowStockCount = products.filter((p) => Number(p.stock_qty || 0) <= 75).length;
    return { totalRevenue, onlineCount, posCount, lowStockCount };
  }, [products, orders]);

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result.outcome === 'accepted') {
      pushToast('Alpha One Enterprises installed as an app!', 'success');
    } else if (result.outcome === 'already_installed') {
      pushToast('App is already installed on this device.', 'info');
    } else if (result.outcome === 'ios_manual' || result.outcome === 'manual_instructions') {
      setShowInstallHelp(true);
    }
  };

  const handleExportExcel = () => {
    try {
      const fileName = exportBusinessReportToExcel(products, orders);
      pushToast(`Downloaded ${fileName}`, 'success');
    } catch (err) {
      pushToast(err?.message || 'Excel export failed.', 'error');
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100/80">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
              <Package2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                  Alpha One POS
                </h1>
                {isDemoMode ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    <Database className="h-2.5 w-2.5" />
                    Demo Storage
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      realtimeStatus === 'live'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Wifi className="h-2.5 w-2.5" />
                    {realtimeStatus === 'live' ? 'Realtime Live' : 'Syncing...'}
                  </span>
                )}
              </div>
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-600"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to Store
              </Link>
            </div>
          </div>

          {/* Top-Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {isDemoMode ? (
              <button
                type="button"
                onClick={resetDemoData}
                title="Reset demo products & orders"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => refreshAll({ silent: true })}
                title="Refresh live data"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleInstallClick}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isInstalled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isInstalled ? 'App Installed' : 'Install App'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Compact KPI Strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Sales</span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums">
              {formatINRCompact(stats.totalRevenue)}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              {orders.length} unified orders
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Online Orders</span>
              <Globe className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums">
              {stats.onlineCount}
            </div>
            <div className="mt-0.5 text-[11px] text-sky-600 font-medium">
              From storefront
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Counter Bills</span>
              <Store className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums">
              {stats.posCount}
            </div>
            <div className="mt-0.5 text-[11px] text-indigo-600 font-medium">
              From Billing POS
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Low Stock Alerts</span>
              <AlertTriangle
                className={`h-4 w-4 ${
                  stats.lowStockCount > 0 ? 'text-amber-500' : 'text-emerald-500'
                }`}
              />
            </div>
            <div className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums">
              {stats.lowStockCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              ≤ 75 units remaining
            </div>
          </div>
        </div>

        {/* 3 Clean Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {[
            { id: 'pos', label: 'Billing POS', icon: Calculator },
            { id: 'inventory', label: 'Live Inventory', icon: Boxes },
            { id: 'orders', label: 'Orders & Sales History', icon: ClipboardList },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Views */}
        {activeTab === 'pos' && (
          <PosTab onInvoiceReady={(order) => setSelectedInvoice(order)} />
        )}
        {activeTab === 'inventory' && <InventoryTab />}
        {activeTab === 'orders' && (
          <OrdersTab onSelectOrder={(order) => setSelectedInvoice(order)} />
        )}
      </main>

      {/* Invoice Reprint Modal */}
      <InvoiceModal
        order={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* PWA Install Instructions Modal (for iOS Safari / browsers without prompt) */}
      {showInstallHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={() => setShowInstallHelp(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowInstallHelp(false)}
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Share className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              Install Alpha One App
            </h3>
            {isIOS ? (
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                On iPhone/iPad Safari, tap the <strong>Share</strong> button in the browser
                toolbar, then choose <strong>&ldquo;Add to Home Screen&rdquo;</strong> to launch
                Alpha One Enterprises as a full-screen POS app.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Open this site over <strong>HTTPS</strong> in Chrome, Edge, or Android browser,
                then click the <strong>Install</strong> icon in the address bar (or menu →{' '}
                <strong>Add to Home Screen</strong> / <strong>Install App</strong>).
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowInstallHelp(false)}
              className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-emerald-600"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
