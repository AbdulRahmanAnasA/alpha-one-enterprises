import React, { useMemo, useState } from 'react';
import {
  ShoppingCart,
  Tag,
  ShieldCheck,
  Zap,
  Truck,
  Plus,
  Minus,
  PackageSearch,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatINRCompact,
  unitShort,
  unitPlural,
  getStockStatus,
} from '../lib/formatters';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';
import InvoiceModal from '../components/InvoiceModal';
import ProductImage from '../components/ProductImage';

function ProductCard({ product, onAdd }) {
  const [qty, setQty] = useState(1);
  const stockStatus = getStockStatus(product.stock_qty);
  const isOut = Number(product.stock_qty || 0) <= 0;
  const maxStock = Math.max(1, Number(product.stock_qty || 0));
  const moq = Number(product.min_wholesale_qty || 1);
  const isWholesaleQty = qty >= moq;
  const unitLabel = unitShort(product.unit);

  const handleQtyChange = (val) => {
    const num = Math.floor(Number(val) || 1);
    setQty(Math.max(1, Math.min(maxStock, num)));
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      {/* Image + Stock Badge */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <ProductImage
          src={product.image_url}
          alt={product.name}
          category={product.category}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${stockStatus.classes}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              stockStatus.tone === 'in'
                ? 'bg-emerald-500'
                : stockStatus.tone === 'low'
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
          />
          {stockStatus.label}
        </span>

        <span className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
          GST {product.gst_rate ?? 18}%
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
          {product.category || 'Packing Materials'}
        </div>
        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 leading-snug">
          {product.name}
        </h3>

        {/* Dual Pricing Box */}
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Retail
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
              {formatINRCompact(product.retail_price)}
              <span className="text-[11px] font-medium text-slate-500">/{unitLabel}</span>
            </div>
          </div>

          <div className="border-l border-slate-200 pl-2.5">
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              <Tag className="h-2.5 w-2.5" />
              Wholesale
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-emerald-700 tabular-nums">
              {formatINRCompact(product.wholesale_price)}
              <span className="text-[11px] font-medium text-emerald-600">/{unitLabel}</span>
            </div>
            <div className="text-[10px] font-medium text-emerald-700/80">
              for {moq}+ {unitPlural(product.unit)}
            </div>
          </div>
        </div>

        {/* Qty selector & Add to Cart */}
        <div className="mt-auto pt-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                disabled={isOut}
                onClick={() => handleQtyChange(qty - 1)}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-l-xl text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                disabled={isOut}
                min={1}
                max={maxStock}
                value={qty}
                onChange={(e) => handleQtyChange(e.target.value)}
                aria-label="Quantity"
                className="h-8 w-12 border-x border-slate-200 text-center text-xs font-bold text-slate-900 tabular-nums focus:outline-none disabled:opacity-40"
              />
              <button
                type="button"
                disabled={isOut}
                onClick={() => handleQtyChange(qty + 1)}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-r-xl text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {!isOut && moq <= maxStock && (
              <button
                type="button"
                onClick={() => setQty(moq)}
                className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                  isWholesaleQty
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {isWholesaleQty ? 'MOQ Active ✓' : `Set ${moq} (MOQ)`}
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={isOut}
            onClick={() => {
              if (onAdd(product, qty)) {
                setQty(1);
              }
            }}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${
              isWholesaleQty && !isOut
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                : 'bg-slate-900 text-white hover:bg-emerald-600'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>
              {isOut
                ? 'Out of Stock'
                : isWholesaleQty
                ? `Add at Wholesale (${formatINRCompact(product.wholesale_price)}/${unitLabel})`
                : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Storefront() {
  const { products, loading, error, refreshAll, addToCart } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category || 'General'));
    return ['All', ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        selectedCategory === 'All' || (p.category || 'General') === selectedCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.unit || '').toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative overflow-hidden bg-slate-900 text-white">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <Zap className="h-3.5 w-3.5" />
                  Live Inventory • Direct Wholesale &amp; Retail
                </span>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Quality Packing Materials,{' '}
                  <span className="text-emerald-400">One Smart Price</span>
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Order PET bottles, food containers, kraft bags, foils, and disposables
                  online with automatic wholesale pricing at MOQ and instant GST invoicing.
                </p>
              </div>

              {/* Feature Pills */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 lg:w-72 shrink-0">
                <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
                  <Tag className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div className="text-xs">
                    <div className="font-bold text-white">Auto Wholesale MOQ</div>
                    <div className="text-slate-400">Applied right in your cart</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div className="text-xs">
                    <div className="font-bold text-white">GST Tax Invoices</div>
                    <div className="text-slate-400">CGST + SGST split ready</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
                  <Truck className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div className="text-xs">
                    <div className="font-bold text-white">Fast Local Dispatch</div>
                    <div className="text-slate-400">UPI &amp; Cash on Delivery</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {error && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => refreshAll()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-semibold hover:bg-rose-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No matching products found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onViewInvoice={(order) => setInvoiceOrder(order)}
      />

      <InvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
}
