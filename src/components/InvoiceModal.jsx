import React, { useState } from 'react';
import { X, Printer, Package2, Receipt, FileText } from 'lucide-react';
import { formatINR, formatDateTime, round2 } from '../lib/formatters';

export default function InvoiceModal({ order, onClose }) {
  const [layout, setLayout] = useState('a4'); // 'a4' | 'thermal'

  if (!order) return null;

  const gstAmount = Number(order.gst_amount || 0);
  const cgst = round2(gstAmount / 2);
  const sgst = round2(gstAmount - cgst);
  const items = order.order_items || [];
  const isOnline = order.source === 'online';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Toolbar (hidden during print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800">GST Tax Invoice</span>
            <div className="ml-2 inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLayout('a4')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                  layout === 'a4'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="h-3 w-3" />
                A4
              </button>
              <button
                type="button"
                onClick={() => setLayout('thermal')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                  layout === 'thermal'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Receipt className="h-3 w-3" />
                Thermal 80mm
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Area */}
        <div className="overflow-y-auto p-4 sm:p-6 bg-slate-100/70">
          <div
            id="printable-invoice"
            className={`mx-auto bg-white p-6 shadow-sm border border-slate-200 ${
              layout === 'thermal'
                ? 'invoice-thermal max-w-[320px] font-mono text-xs'
                : 'max-w-[650px] rounded-xl text-sm'
            }`}
          >
            {/* Header */}
            <div
              className={`flex ${
                layout === 'thermal'
                  ? 'flex-col items-center text-center border-b border-dashed border-slate-300 pb-3'
                  : 'items-start justify-between border-b-2 border-slate-900 pb-4'
              }`}
            >
              <div className={layout === 'thermal' ? 'text-center' : ''}>
                <div
                  className={`flex items-center gap-2 ${
                    layout === 'thermal' ? 'justify-center' : ''
                  }`}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                    <Package2 className="h-5 w-5" />
                  </div>
                  <h1
                    className={`font-extrabold tracking-tight text-slate-900 ${
                      layout === 'thermal' ? 'text-base' : 'text-xl'
                    }`}
                  >
                    Alpha One Enterprises
                  </h1>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600 leading-snug">
                  Wholesale &amp; Retail Packing Materials
                  <br />
                  Industrial Area Phase 2, Bengaluru — 560058
                  <br />
                  Ph: +91 98765 01234 • GSTIN: 29ABCDE1234F1Z5
                </p>
              </div>

              <div className={layout === 'thermal' ? 'mt-3' : 'text-right'}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tax Invoice
                </div>
                <div className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">
                  {order.invoice_no}
                </div>
                <div className="mt-1 text-[11px] text-slate-600">
                  {formatDateTime(order.created_at)}
                </div>
                <span
                  className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    isOnline
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {isOnline ? 'Online Order' : 'POS Counter'}
                </span>
              </div>
            </div>

            {/* Customer Info */}
            <div
              className={`mt-4 grid gap-3 ${
                layout === 'thermal'
                  ? 'grid-cols-1 border-b border-dashed border-slate-300 pb-3'
                  : 'grid-cols-2 rounded-xl bg-slate-50 p-3.5'
              }`}
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Billed To
                </div>
                <div className="mt-0.5 font-bold text-slate-900">
                  {order.customer_name || 'Walk-in Customer'}
                </div>
                {order.customer_phone && (
                  <div className="text-xs text-slate-600">Ph: {order.customer_phone}</div>
                )}
                {order.customer_address && (
                  <div className="text-xs text-slate-600">{order.customer_address}</div>
                )}
              </div>
              <div className={layout === 'thermal' ? '' : 'text-right'}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Payment Details
                </div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {order.payment_method || 'Cash'}
                </div>
                <div className="text-xs font-medium text-emerald-700 uppercase">
                  Status: {order.status || 'completed'}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mt-4">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-300 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2 pr-2">Item</th>
                    <th className="py-2 px-2 text-right">Qty</th>
                    <th className="py-2 px-2 text-right">Rate</th>
                    <th className="py-2 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.length > 0 ? (
                    items.map((item, idx) => (
                      <tr key={item.id || idx} className="text-xs text-slate-800">
                        <td className="py-2 pr-2 font-medium">{item.product_name}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{item.qty}</td>
                        <td className="py-2 px-2 text-right tabular-nums">
                          {formatINR(item.unit_price)}
                        </td>
                        <td className="py-2 pl-2 text-right font-semibold tabular-nums">
                          {formatINR(item.line_total)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-xs text-slate-400">
                        Itemized details loading...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="mt-4 border-t border-slate-300 pt-3">
              <div className="ml-auto space-y-1.5 text-xs max-w-[260px]">
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Subtotal</span>
                  <span className="font-medium tabular-nums">
                    {formatINR(order.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST</span>
                  <span className="tabular-nums">{formatINR(cgst)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST</span>
                  <span className="tabular-nums">{formatINR(sgst)}</span>
                </div>
                <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatINR(order.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 border-t border-dashed border-slate-300 pt-3 text-center text-[11px] text-slate-500">
              <p className="font-semibold text-slate-700">
                Thank you for doing business with Alpha One Enterprises!
              </p>
              <p className="mt-0.5">
                This is a computer-generated GST invoice • Subject to Bengaluru jurisdiction
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
