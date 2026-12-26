import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Smartphone,
  Banknote,
  Loader2,
  Printer,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals, formatINR } from '../lib/formatters';

export default function CheckoutModal({ isOpen, onClose, onViewInvoice }) {
  const { cartItems, placeOrder, clearCart, pushToast } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isOpen) return null;

  const totals = calculateOrderTotals(cartItems, 'auto');

  const handleClose = () => {
    setConfirmedOrder(null);
    setFormError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Please enter your name or business name.');
      return;
    }
    if (!/^\d{10}$/.test(customerPhone.replace(/\D/g, '').slice(-10))) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!customerAddress.trim()) {
      setFormError('Please enter your delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        items: cartItems,
        source: 'online',
        pricingMode: 'auto',
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_address: customerAddress,
        payment_method: paymentMethod,
      });

      clearCart();
      setConfirmedOrder(order);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      pushToast(`Order ${order.invoice_no} placed successfully!`, 'success');
    } catch (err) {
      setFormError(err?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        {confirmedOrder ? (
          /* Order Confirmation Screen */
          <div className="p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
              Order Confirmed!
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Thank you, <span className="font-semibold">{confirmedOrder.customer_name}</span>.
              Your order has been synced live with our store inventory &amp; billing desk.
            </p>

            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-left text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Order / Invoice ID</span>
                <span className="font-mono font-bold text-slate-900">
                  {confirmedOrder.invoice_no}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Payment Method</span>
                <span className="font-semibold text-slate-900">
                  {confirmedOrder.payment_method}
                </span>
              </div>
              <div className="flex justify-between border-t border-emerald-200/80 pt-2 mt-1">
                <span className="font-semibold text-slate-800">Grand Total</span>
                <span className="text-base font-extrabold text-emerald-700 tabular-nums">
                  {formatINR(confirmedOrder.total_amount)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  const orderToPrint = confirmedOrder;
                  handleClose();
                  onViewInvoice?.(orderToPrint);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                View GST Invoice
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                <ShoppingBag className="h-4 w-4" />
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Checkout</h2>
                <p className="text-xs text-slate-500">
                  Complete delivery details for your GST order
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close checkout"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Fresh Squeeze Cafe"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g., 9876543210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Shop / Flat No., Street, Landmark, City, PIN"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-semibold transition ${
                      paymentMethod === 'UPI'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Smartphone className="h-5 w-5 shrink-0" />
                    <span>UPI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-semibold transition ${
                      paymentMethod === 'Cash on Delivery'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Banknote className="h-5 w-5 shrink-0" />
                    <span>Cash on Delivery</span>
                  </button>
                </div>
              </div>

              {/* Order Summary */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items ({totals.items.length})</span>
                  <span className="font-medium tabular-nums">{formatINR(totals.subtotal)}</span>
                </div>
                <div className="mt-1 flex justify-between text-xs text-slate-500">
                  <span>CGST</span>
                  <span className="tabular-nums">{formatINR(totals.cgstAmount)}</span>
                </div>
                <div className="mt-0.5 flex justify-between text-xs text-slate-500">
                  <span>SGST</span>
                  <span className="tabular-nums">{formatINR(totals.sgstAmount)}</span>
                </div>
                <div className="mt-2.5 flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                  <span>Amount Payable</span>
                  <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || totals.items.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>Confirm Order • {formatINR(totals.totalAmount)}</>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
