import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  calculateOrderTotals,
  formatINR,
  formatINRCompact,
  unitShort,
  unitPlural,
} from '../lib/formatters';
import ProductImage from './ProductImage';

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const { cartItems, updateCartQty, removeFromCart, clearCart } = useStore();
  const totals = calculateOrderTotals(cartItems, 'auto');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Cart</h2>
              <p className="text-xs text-slate-500">
                Wholesale rates apply automatically at MOQ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {totals.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Your cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Add packing materials to see instant wholesale pricing and GST calculation.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {totals.items.map((item) => {
                const maxStock = Math.max(1, Number(item.product.stock_qty || 0));
                return (
                  <div
                    key={item.product_id}
                    className={`rounded-2xl border p-3.5 transition ${
                      item.isWholesale
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex gap-3">
                      <ProductImage
                        src={item.product.image_url}
                        alt={item.product_name}
                        category={item.product.category}
                        className="h-16 w-16 shrink-0 rounded-xl border border-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-slate-900">
                            {item.product_name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product_id)}
                            aria-label={`Remove ${item.product_name}`}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatINRCompact(item.unitPrice)}/{unitShort(item.unit)}
                          </span>
                          {item.isWholesale ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              <Tag className="h-2.5 w-2.5" />
                              Wholesale Rate Applied!
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Retail • GST {item.gstRate}%
                            </span>
                          )}
                        </div>

                        {/* Wholesale unlock helper */}
                        {!item.isWholesale && item.qtyToWholesale > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(
                                item.product_id,
                                Math.min(maxStock, item.product.min_wholesale_qty)
                              )
                            }
                            className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800 border border-amber-200/70 hover:bg-amber-100"
                          >
                            <Sparkles className="h-3 w-3 text-amber-600" />
                            Add {item.qtyToWholesale} more for{' '}
                            {formatINRCompact(item.product.wholesale_price)}/
                            {unitShort(item.unit)}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quantity controls & line total */}
                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product_id, item.qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={maxStock}
                          value={item.qty}
                          onChange={(e) => {
                            const val = Math.min(maxStock, Math.max(1, Number(e.target.value) || 1));
                            updateCartQty(item.product_id, val);
                          }}
                          className="h-7 w-16 rounded-lg border border-slate-200 bg-white text-center text-xs font-semibold text-slate-900 tabular-nums focus:border-emerald-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.product_id, Math.min(maxStock, item.qty + 1))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <span className="ml-1 text-[11px] text-slate-400">
                          {unitPlural(item.unit)}
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatINR(item.lineTotal)}
                        </div>
                        {item.savings > 0 && (
                          <div className="text-[10px] font-semibold text-emerald-700 tabular-nums">
                            Saved {formatINRCompact(item.savings)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-slate-400 hover:text-rose-600"
              >
                Clear cart
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {totals.items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            {totals.totalSavings > 0 && (
              <div className="mb-3 flex items-center justify-between rounded-xl bg-emerald-100/80 px-3 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  Total Wholesale Savings
                </span>
                <span className="tabular-nums">{formatINR(totals.totalSavings)}</span>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 text-xs">
                <span>CGST</span>
                <span className="tabular-nums">{formatINR(totals.cgstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 text-xs">
                <span>SGST</span>
                <span className="tabular-nums">{formatINR(totals.sgstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
