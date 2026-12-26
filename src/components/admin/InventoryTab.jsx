import React, { useState } from 'react';
import {
  Plus,
  Minus,
  Pencil,
  X,
  Check,
  Search,
  PackagePlus,
  Loader2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINRCompact, getStockStatus, unitShort } from '../../lib/formatters';
import ProductImage from '../ProductImage';

const EMPTY_PRODUCT = {
  name: '',
  category: 'Food Containers',
  unit: 'piece',
  retail_price: '',
  wholesale_price: '',
  min_wholesale_qty: 50,
  stock_qty: 100,
  gst_rate: 18,
  image_url: '',
};

export default function InventoryTab() {
  const { products, adjustStock, updateProduct, addProduct, pushToast } = useStore();
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_PRODUCT);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newForm, setNewForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  });

  const handleQuickAdjust = async (productId, delta) => {
    try {
      await adjustStock(productId, delta);
    } catch (err) {
      pushToast(err?.message || 'Could not adjust stock.', 'error');
    }
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      category: product.category || '',
      unit: product.unit || 'piece',
      retail_price: product.retail_price,
      wholesale_price: product.wholesale_price,
      min_wholesale_qty: product.min_wholesale_qty,
      stock_qty: product.stock_qty,
      gst_rate: product.gst_rate ?? 18,
      image_url: product.image_url || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);
    try {
      await updateProduct(editingProduct.id, {
        name: editForm.name.trim(),
        category: editForm.category.trim(),
        unit: editForm.unit.trim(),
        retail_price: editForm.retail_price,
        wholesale_price: editForm.wholesale_price,
        min_wholesale_qty: editForm.min_wholesale_qty,
        stock_qty: editForm.stock_qty,
        gst_rate: editForm.gst_rate,
        image_url: editForm.image_url.trim() || null,
      });
      pushToast(`Updated ${editForm.name}`, 'success');
      setEditingProduct(null);
    } catch (err) {
      pushToast(err?.message || 'Failed to update product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newForm.name.trim()) return;
    setSaving(true);
    try {
      await addProduct(newForm);
      pushToast(`Added ${newForm.name} to inventory`, 'success');
      setNewForm(EMPTY_PRODUCT);
      setShowAddModal(false);
    } catch (err) {
      pushToast(err?.message || 'Failed to add product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter inventory by name or category..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-600"
        >
          <PackagePlus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Live Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Retail</th>
                <th className="px-4 py-3.5">Wholesale (MOQ)</th>
                <th className="px-4 py-3.5">GST</th>
                <th className="px-4 py-3.5">Live Stock Qty</th>
                <th className="px-4 py-3.5 text-right">Quick Adjust / Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => {
                const status = getStockStatus(product.stock_qty);
                const unitLabel = unitShort(product.unit);

                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={product.image_url}
                          alt={product.name}
                          category={product.category}
                          className="h-10 w-10 shrink-0 rounded-lg border border-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate max-w-[230px]">
                            {product.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {product.category || 'General'} • per {product.unit}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-semibold text-slate-800 tabular-nums">
                      {formatINRCompact(product.retail_price)}/{unitLabel}
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-semibold text-emerald-700 tabular-nums">
                        {formatINRCompact(product.wholesale_price)}/{unitLabel}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        MOQ: {product.min_wholesale_qty}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs font-medium text-slate-600 tabular-nums">
                      {product.gst_rate ?? 18}%
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${status.classes}`}
                      >
                        {Number(product.stock_qty).toLocaleString('en-IN')} {unitLabel}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="Decrease stock by 10"
                          onClick={() => handleQuickAdjust(product.id, -10)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          title="Decrease stock by 1"
                          onClick={() => handleQuickAdjust(product.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Increase stock by 1"
                          onClick={() => handleQuickAdjust(product.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Increase stock by 50"
                          onClick={() => handleQuickAdjust(product.id, 50)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
                        >
                          +50
                        </button>
                        <button
                          type="button"
                          title="Edit prices & details"
                          onClick={() => openEdit(product)}
                          className="ml-1 inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <ProductFormModal
          title={`Edit: ${editingProduct.name}`}
          form={editForm}
          setForm={setEditForm}
          saving={saving}
          onClose={() => setEditingProduct(null)}
          onSubmit={handleSaveEdit}
          submitLabel="Save Changes"
        />
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <ProductFormModal
          title="Add New Packing Product"
          form={newForm}
          setForm={setNewForm}
          saving={saving}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateProduct}
          submitLabel="Add Product"
        />
      )}
    </div>
  );
}

function ProductFormModal({
  title,
  form,
  setForm,
  saving,
  onClose,
  onSubmit,
  submitLabel,
}) {
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900 truncate pr-4">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
                placeholder="e.g., Bottles & Jars"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Unit
              </label>
              <select
                value={form.unit}
                onChange={(e) => update('unit', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="piece">piece</option>
                <option value="pack">pack</option>
                <option value="roll">roll</option>
                <option value="box">box</option>
                <option value="kg">kg</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Retail Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.retail_price}
                onChange={(e) => update('retail_price', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Wholesale Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.wholesale_price}
                onChange={(e) => update('wholesale_price', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                MOQ Qty *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.min_wholesale_qty}
                onChange={(e) => update('min_wholesale_qty', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stock Qty *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.stock_qty}
                onChange={(e) => update('stock_qty', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                GST (%)
              </label>
              <select
                value={form.gst_rate}
                onChange={(e) => update('gst_rate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={form.image_url}
              onChange={(e) => update('image_url', e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
