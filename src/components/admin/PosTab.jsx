import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  Banknote,
  Smartphone,
  Tag,
  User,
  Phone,
  Loader2,
  ShoppingBasket,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  calculateOrderTotals,
  formatINR,
  formatINRCompact,
  unitShort,
  getStockStatus,
} from '../../lib/formatters';
import ProductImage from '../ProductImage';

export default function PosTab({ onInvoiceReady }) {
  const { products, placeOrder, pushToast } = useStore();
  const [search, setSearch] = useState('');
  const [pricingMode, setPricingMode] = useState('auto'); // 'auto' | 'retail' | 'wholesale'
  const [billItems, setBillItems] = useState([]); // [{ productId, qty }]
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [submitting, setSubmitting] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const hydratedBill = useMemo(
    () =>
      billItems
        .map((entry) => {
          const product = products.find((p) => p.id === entry.productId);
          if (!product) return null;
          return { product, qty: entry.qty };
        })
        .filter(Boolean),
    [billItems, products]
  );

  const totals = useMemo(
    () => calculateOrderTotals(hydratedBill, pricingMode),
    [hydratedBill, pricingMode]
  );

  const addProductToBill = (product, qtyToAdd = 1) => {
    const available = Number(product.stock_qty || 0);
    if (available <= 0) {
      pushToast(`${product.name} is out of stock.`, 'error');
      return;
    }

    setBillItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const nextQty = Math.min(available, existing.qty + qtyToAdd);
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: nextQty } : i
        );
      }
      return [...prev, { productId: product.id, qty: Math.min(available, qtyToAdd) }];
    });
  };

  const updateBillQty = (productId, nextQty) => {
    const qty = Math.floor(Number(nextQty) || 0);
    if (qty <= 0) {
      setBillItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    const product = products.find((p) => p.id === productId);
    const maxStock = product ? Number(product.stock_qty || 1) : qty;
    setBillItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, qty: Math.min(maxStock, qty) } : i
      )
    );
  };

  const removeBillItem = (productId) => {
    setBillItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearBill = () => {
    setBillItems([]);
    setCustomerName('');
    setCustomerPhone('');
  };

  const handleCompleteBill = async () => {
    if (hydratedBill.length === 0) {
      pushToast('Add at least one product to the bill.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        items: hydratedBill,
        source: 'pos_billing',
        pricingMode,
        customer_name: customerName || 'Walk-in Customer',
        customer_phone: customerPhone,
        customer_address: 'Counter Sale',
        payment_method: paymentMethod,
      });

      clearBill();
      pushToast(`Bill ${order.invoice_no} saved & stock updated!`, 'success');
      onInvoiceReady?.(order);
    } catch (err) {
      pushToast(err?.message || 'Failed to save POS bill.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Quick-Add Product Picker */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Quick search product to add to bill..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs font-medium text-slate-500 shrink-0">
            Tap any item to add • <span className="font-bold text-slate-800">{filteredProducts.length}</span> items
          </div>
        </div>

        {/* Product Quick Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredProducts.map((product) => {
            const stock = getStockStatus(product.stock_qty);
            const isOut = Number(product.stock_qty || 0) <= 0;
            const inBill = billItems.find((b) => b.productId === product.id);
            const unitLabel = unitShort(product.unit);

            return (
              <button
                key={product.id}
                type="button"
                disabled={isOut}
                onClick={() => addProductToBill(product, 1)}
                className={`group flex items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${
                  inBill
                    ? 'border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-300'
                    : 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-sm'
                }`}
              >
                <ProductImage
                  src={product.image_url}
                  alt={product.name}
                  category={product.category}
                  className="h-14 w-14 shrink-0 rounded-xl border border-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="truncate text-sm font-bold text-slate-900">
                      {product.name}
                    </span>
                    {inBill && (
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white tabular-nums shrink-0">
                        {inBill.qty}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                    <span className="font-semibold text-slate-800 tabular-nums">
                      R: {formatINRCompact(product.retail_price)}/{unitLabel}
                    </span>
                    <span className="font-semibold text-emerald-700 tabular-nums">
                      W: {formatINRCompact(product.wholesale_price)} ({product.min_wholesale_qty}+)
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px]">
                    <span className={`font-semibold ${stock.tone === 'out' ? 'text-rose-600' : stock.tone === 'low' ? 'text-amber-600' : 'text-slate-500'}`}>
                      {stock.label}
                    </span>
                    <span className="text-slate-400">GST {product.gst_rate ?? 18}%</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Active Counter Bill */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Bill Header + Pricing Mode Toggle */}
          <div className="border-b border-slate-200 bg-slate-900 px-4 py-3.5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBasket className="h-5 w-5 text-emerald-400" />
                <h2 className="text-sm font-bold">Active Counter Bill</h2>
              </div>
              {billItems.length > 0 && (
                <button
                  type="button"
                  onClick={clearBill}
                  className="text-[11px] font-medium text-slate-300 hover:text-rose-300"
                >
                  Clear Bill
                </button>
              )}
            </div>

            {/* Pricing Toggle: Auto / Retail / Wholesale */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-800 p-1 text-[11px] font-semibold">
              {[
                { id: 'auto', label: 'Auto (MOQ)' },
                { id: 'retail', label: 'Force Retail' },
                { id: 'wholesale', label: 'Force Wholesale' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPricingMode(opt.id)}
                  className={`rounded-lg px-2 py-1.5 transition ${
                    pricingMode === opt.id
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Line Items */}
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 px-4">
            {totals.items.length === 0 ? (
              <div className="py-10 text-center">
                <ShoppingBasket className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-xs font-medium text-slate-500">
                  No items in bill yet. Click a product on the left to start billing.
                </p>
              </div>
            ) : (
              totals.items.map((item) => {
                const maxStock = Math.max(1, Number(item.product.stock_qty || 0));
                return (
                  <div key={item.product_id} className="py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {item.product_name}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-800 tabular-nums">
                            {formatINRCompact(item.unitPrice)}/{unitShort(item.unit)}
                          </span>
                          {item.isWholesale ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                              <Tag className="h-2.5 w-2.5" />
                              Wholesale
                            </span>
                          ) : (
                            <span className="text-[10px]">Retail</span>
                          )}
                          <span className="text-[10px]">• {item.gstRate}% GST</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBillItem(item.product_id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateBillQty(item.product_id, item.qty - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={maxStock}
                          value={item.qty}
                          onChange={(e) => updateBillQty(item.product_id, e.target.value)}
                          className="h-6 w-14 rounded-md border border-slate-200 text-center text-xs font-bold tabular-nums focus:border-emerald-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateBillQty(item.product_id, item.qty + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        {item.product.min_wholesale_qty <= maxStock &&
                          item.qty < item.product.min_wholesale_qty &&
                          pricingMode === 'auto' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBillQty(item.product_id, item.product.min_wholesale_qty)
                              }
                              className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            >
                              MOQ {item.product.min_wholesale_qty}
                            </button>
                          )}
                      </div>
                      <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Customer Info & Payment */}
          <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <User className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name (opt.)"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                  paymentMethod === 'Cash'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Banknote className="h-3.5 w-3.5" />
                Cash
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                  paymentMethod === 'UPI'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                UPI
              </button>
            </div>

            {/* GST Totals */}
            <div className="space-y-1 border-t border-slate-200 pt-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>CGST</span>
                <span className="tabular-nums">{formatINR(totals.cgstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>SGST</span>
                <span className="tabular-nums">{formatINR(totals.sgstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting || totals.items.length === 0}
              onClick={handleCompleteBill}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Bill...
                </>
              ) : (
                <>
                  <Printer className="h-4 w-4" />
                  Complete Bill &amp; Print
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
