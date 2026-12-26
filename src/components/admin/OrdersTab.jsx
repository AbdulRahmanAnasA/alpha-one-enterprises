import React, { useMemo, useState } from 'react';
import {
  Search,
  Globe,
  Store,
  Printer,
  ClipboardList,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, formatDateTime } from '../../lib/formatters';

export default function OrdersTab({ onSelectOrder }) {
  const { orders } = useStore();
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'online' | 'pos_billing'
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const sourceMatch = sourceFilter === 'all' || o.source === sourceFilter;
      const searchMatch =
        !q ||
        (o.invoice_no || '').toLowerCase().includes(q) ||
        (o.customer_name || '').toLowerCase().includes(q) ||
        (o.customer_phone || '').toLowerCase().includes(q) ||
        (o.payment_method || '').toLowerCase().includes(q);
      return sourceMatch && searchMatch;
    });
  }, [orders, sourceFilter, search]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${orders.length})` },
            {
              id: 'online',
              label: `Online (${orders.filter((o) => o.source === 'online').length})`,
            },
            {
              id: 'pos_billing',
              label: `POS Counter (${orders.filter((o) => o.source === 'pos_billing').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                sourceFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, customer, phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Unified Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Invoice No</th>
                <th className="px-4 py-3.5">Channel</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5 text-right">GST</th>
                <th className="px-4 py-3.5 text-right">Grand Total</th>
                <th className="px-4 py-3.5 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <ClipboardList className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-xs font-medium text-slate-500">
                      No matching orders found.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const isOnline = order.source === 'online';
                  const itemCount = (order.order_items || []).length;

                  return (
                    <tr
                      key={order.id}
                      onClick={() => onSelectOrder?.(order)}
                      className="cursor-pointer transition hover:bg-emerald-50/40"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                        {order.invoice_no}
                        {itemCount > 0 && (
                          <span className="ml-1.5 font-sans text-[10px] font-medium text-slate-400">
                            ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            isOnline
                              ? 'border-sky-200 bg-sky-50 text-sky-700'
                              : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {isOnline ? (
                            <Globe className="h-3 w-3" />
                          ) : (
                            <Store className="h-3 w-3" />
                          )}
                          {isOnline ? 'Online' : 'POS Counter'}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="text-xs font-bold text-slate-900">
                          {order.customer_name || 'Walk-in Customer'}
                        </div>
                        {order.customer_phone && (
                          <div className="text-[11px] text-slate-500">
                            {order.customer_phone}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatDateTime(order.created_at)}
                      </td>

                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {order.payment_method || '-'}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">
                        {formatINR(order.gst_amount)}
                      </td>

                      <td className="px-4 py-3 text-right text-xs font-extrabold text-slate-900 tabular-nums">
                        {formatINR(order.total_amount)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOrder?.(order);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Printer className="h-3 w-3" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-400">
        Click any order row to view or reprint its GST Tax Invoice. New online orders appear here automatically in real time.
      </p>
    </div>
  );
}
