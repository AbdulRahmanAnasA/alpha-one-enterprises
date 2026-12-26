import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  MOCK_PRODUCTS,
  MOCK_ORDERS,
} from '../lib/supabase';
import { calculateOrderTotals, generateInvoiceNo, round2 } from '../lib/formatters';

const StoreContext = createContext(null);

const DEMO_PRODUCTS_KEY = 'aoe_demo_products_v1';
const DEMO_ORDERS_KEY = 'aoe_demo_orders_v1';
const CART_STORAGE_KEY = 'aoe_cart_v1';
const DEMO_CHANNEL_NAME = 'aoe_demo_realtime_channel';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [realtimeStatus, setRealtimeStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'demo'
  );
  const [toasts, setToasts] = useState([]);

  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const broadcastRef = useRef(null);

  const pushToast = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // Helper: fetch full order with order_items from Supabase
  const fetchOrderWithItems = useCallback(async (orderId) => {
    if (!supabase) return null;
    const { data, error: err } = await supabase
      .from('orders')
      .select('*, order_items (*)')
      .eq('id', orderId)
      .single();
    if (err) return null;
    return data;
  }, []);

  const refreshAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);

    if (!isSupabaseConfigured) {
      const storedProducts = readStorage(DEMO_PRODUCTS_KEY, MOCK_PRODUCTS);
      const storedOrders = readStorage(DEMO_ORDERS_KEY, MOCK_ORDERS);
      setProducts(storedProducts);
      setOrders(storedOrders);
      setRealtimeStatus('demo');
      setLoading(false);
      return;
    }

    try {
      const [prodRes, orderRes] = await Promise.all([
        supabase.from('products').select('*').order('name', { ascending: true }),
        supabase
          .from('orders')
          .select('*, order_items (*)')
          .order('created_at', { ascending: false }),
      ]);

      if (prodRes.error) throw prodRes.error;
      if (orderRes.error) throw orderRes.error;

      setProducts(prodRes.data || []);
      setOrders(orderRes.data || []);
    } catch (err) {
      console.error('Supabase fetch error:', err);
      setError(
        err?.message ||
          'Unable to connect to Supabase. Please verify your URL, anon key, and schema.sql.'
      );
      // Keep demo data visible so UI remains usable
      if (products.length === 0) {
        setProducts(MOCK_PRODUCTS);
        setOrders(MOCK_ORDERS);
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initial load + Realtime sync
  useEffect(() => {
    refreshAll();

    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('aoe-live-sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              setProducts((prev) => {
                if (prev.some((p) => p.id === payload.new.id)) return prev;
                return [...prev, payload.new].sort((a, b) => a.name.localeCompare(b.name));
              });
            } else if (payload.eventType === 'UPDATE') {
              setProducts((prev) =>
                prev.map((p) => (p.id === payload.new.id ? payload.new : p))
              );
            } else if (payload.eventType === 'DELETE') {
              setProducts((prev) => prev.filter((p) => p.id !== payload.old.id));
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          async (payload) => {
            if (payload.eventType === 'INSERT') {
              // Brief delay lets order_items finish inserting from the client
              setTimeout(async () => {
                const fullOrder = await fetchOrderWithItems(payload.new.id);
                const record = fullOrder || { ...payload.new, order_items: [] };
                setOrders((prev) => {
                  if (prev.some((o) => o.id === record.id)) {
                    return prev.map((o) => (o.id === record.id ? record : o));
                  }
                  return [record, ...prev];
                });
                if (payload.new.source === 'online') {
                  pushToast(`Live Online Order: ${payload.new.invoice_no}`, 'success');
                }
              }, 350);
            } else if (payload.eventType === 'UPDATE') {
              const fullOrder = await fetchOrderWithItems(payload.new.id);
              const record = fullOrder || payload.new;
              setOrders((prev) =>
                prev.map((o) => (o.id === record.id ? { ...o, ...record } : o))
              );
            } else if (payload.eventType === 'DELETE') {
              setOrders((prev) => prev.filter((o) => o.id !== payload.old.id));
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') setRealtimeStatus('live');
          else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')
            setRealtimeStatus('error');
          else setRealtimeStatus('connecting');
        });

      return () => {
        supabase.removeChannel(channel);
      };
    }

    // Demo Mode: cross-tab live sync via BroadcastChannel + storage events
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(DEMO_CHANNEL_NAME);
      broadcastRef.current = bc;
      bc.onmessage = (event) => {
        const { type, invoiceNo, source } = event.data || {};
        if (type === 'SYNC') {
          setProducts(readStorage(DEMO_PRODUCTS_KEY, MOCK_PRODUCTS));
          setOrders(readStorage(DEMO_ORDERS_KEY, MOCK_ORDERS));
          if (invoiceNo && source === 'online') {
            pushToast(`Live Online Order: ${invoiceNo}`, 'success');
          }
        }
      };
    }

    const handleStorage = (e) => {
      if (e.key === DEMO_PRODUCTS_KEY) {
        setProducts(readStorage(DEMO_PRODUCTS_KEY, MOCK_PRODUCTS));
      }
      if (e.key === DEMO_ORDERS_KEY) {
        setOrders(readStorage(DEMO_ORDERS_KEY, MOCK_ORDERS));
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      broadcastRef.current?.close();
    };
  }, [refreshAll, fetchOrderWithItems, pushToast]);

  const notifyDemoTabs = useCallback((extra = {}) => {
    try {
      broadcastRef.current?.postMessage({ type: 'SYNC', ...extra });
    } catch {
      // ignore
    }
  }, []);

  // Cart helpers
  const addToCart = useCallback(
    (product, qtyToAdd = 1) => {
      const qty = Math.max(1, Math.floor(Number(qtyToAdd) || 1));
      const available = Number(product.stock_qty || 0);
      if (available <= 0) {
        pushToast(`${product.name} is currently out of stock.`, 'error');
        return false;
      }

      setCart((prev) => {
        const existing = prev.find((item) => item.productId === product.id);
        if (existing) {
          const nextQty = Math.min(available, existing.qty + qty);
          return prev.map((item) =>
            item.productId === product.id ? { ...item, qty: nextQty } : item
          );
        }
        return [...prev, { productId: product.id, qty: Math.min(available, qty) }];
      });
      pushToast(`Added ${qty} × ${product.name} to cart`, 'success');
      return true;
    },
    [pushToast]
  );

  const updateCartQty = useCallback((productId, nextQty) => {
    const qty = Math.floor(Number(nextQty) || 0);
    setCart((prev) => {
      if (qty <= 0) return prev.filter((item) => item.productId !== productId);
      return prev.map((item) =>
        item.productId === productId ? { ...item, qty } : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // Hydrated cart items mapped against live products
  const cartItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      const clampedQty = Math.min(entry.qty, Math.max(1, Number(product.stock_qty || 1)));
      return { product, qty: product.stock_qty > 0 ? clampedQty : entry.qty };
    })
    .filter(Boolean);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  // Unified order creation (used by BOTH Storefront Checkout and POS Billing)
  const placeOrder = useCallback(
    async ({
      items,
      source = 'online',
      pricingMode = 'auto',
      customer_name = '',
      customer_phone = '',
      customer_address = '',
      payment_method = 'UPI',
    }) => {
      if (!items || items.length === 0) {
        throw new Error('Add at least one product before completing the order.');
      }

      const totals = calculateOrderTotals(items, pricingMode);
      const invoice_no = generateInvoiceNo(source);

      const orderPayload = {
        invoice_no,
        source,
        customer_name: (customer_name || '').trim() || (source === 'pos_billing' ? 'Walk-in Customer' : 'Customer'),
        customer_phone: (customer_phone || '').trim() || null,
        customer_address:
          (customer_address || '').trim() || (source === 'pos_billing' ? 'Counter Sale' : null),
        subtotal: totals.subtotal,
        gst_amount: totals.gstAmount,
        total_amount: totals.totalAmount,
        payment_method,
        status: 'completed',
      };

      const itemsPayload = totals.items.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        qty: item.qty,
        unit_price: item.unitPrice,
        line_total: item.lineTotal,
      }));

      if (!isSupabaseConfigured || !supabase) {
        const orderId = `demo-order-${Date.now()}`;
        const newOrder = {
          id: orderId,
          ...orderPayload,
          created_at: new Date().toISOString(),
          order_items: itemsPayload.map((it, idx) => ({
            id: `${orderId}-item-${idx}`,
            order_id: orderId,
            ...it,
          })),
        };

        const nextProducts = products.map((p) => {
          const ordered = itemsPayload.find((it) => it.product_id === p.id);
          if (!ordered) return p;
          return { ...p, stock_qty: Math.max(0, Number(p.stock_qty || 0) - ordered.qty) };
        });
        const nextOrders = [newOrder, ...orders];

        setProducts(nextProducts);
        setOrders(nextOrders);
        localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(nextProducts));
        localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(nextOrders));
        notifyDemoTabs({ invoiceNo: invoice_no, source });

        return newOrder;
      }

      // 1. Insert order row
      const { data: createdOrder, error: orderErr } = await supabase
        .from('orders')
        .insert([orderPayload])
        .select()
        .single();
      if (orderErr) throw orderErr;

      // 2. Insert order_items rows
      const { data: createdItems, error: itemsErr } = await supabase
        .from('order_items')
        .insert(itemsPayload.map((it) => ({ ...it, order_id: createdOrder.id })))
        .select();
      if (itemsErr) throw itemsErr;

      // 3. Decrement stock_qty in products table in real time
      for (const it of itemsPayload) {
        const { error: rpcErr } = await supabase.rpc('decrement_product_stock', {
          p_product_id: it.product_id,
          p_qty: it.qty,
        });

        if (rpcErr) {
          // Fallback direct update if the helper RPC wasn't executed yet
          const prod = products.find((p) => p.id === it.product_id);
          const nextStock = Math.max(0, Number(prod?.stock_qty || 0) - it.qty);
          await supabase
            .from('products')
            .update({ stock_qty: nextStock })
            .eq('id', it.product_id);
        }
      }

      const completeOrder = {
        ...createdOrder,
        order_items: createdItems || itemsPayload,
      };

      // Optimistically update local state (Realtime dedupes by id)
      setOrders((prev) => {
        if (prev.some((o) => o.id === completeOrder.id)) {
          return prev.map((o) => (o.id === completeOrder.id ? completeOrder : o));
        }
        return [completeOrder, ...prev];
      });
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = itemsPayload.find((it) => it.product_id === p.id);
          if (!ordered) return p;
          return { ...p, stock_qty: Math.max(0, Number(p.stock_qty || 0) - ordered.qty) };
        })
      );

      return completeOrder;
    },
    [products, orders, notifyDemoTabs]
  );

  // Inventory actions
  const updateProduct = useCallback(
    async (productId, updates) => {
      const sanitized = {
        ...updates,
        ...(updates.retail_price !== undefined
          ? { retail_price: round2(Math.max(0, Number(updates.retail_price))) }
          : {}),
        ...(updates.wholesale_price !== undefined
          ? { wholesale_price: round2(Math.max(0, Number(updates.wholesale_price))) }
          : {}),
        ...(updates.min_wholesale_qty !== undefined
          ? { min_wholesale_qty: Math.max(1, Math.floor(Number(updates.min_wholesale_qty))) }
          : {}),
        ...(updates.stock_qty !== undefined
          ? { stock_qty: Math.max(0, Math.floor(Number(updates.stock_qty))) }
          : {}),
        ...(updates.gst_rate !== undefined
          ? { gst_rate: Math.max(0, Math.min(28, Number(updates.gst_rate))) }
          : {}),
      };

      if (!isSupabaseConfigured || !supabase) {
        const nextProducts = products.map((p) =>
          p.id === productId ? { ...p, ...sanitized } : p
        );
        setProducts(nextProducts);
        localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(nextProducts));
        notifyDemoTabs();
        return nextProducts.find((p) => p.id === productId);
      }

      const { data, error: err } = await supabase
        .from('products')
        .update(sanitized)
        .eq('id', productId)
        .select()
        .single();
      if (err) throw err;

      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      return data;
    },
    [products, notifyDemoTabs]
  );

  const adjustStock = useCallback(
    async (productId, delta) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return null;
      const nextStock = Math.max(0, Number(target.stock_qty || 0) + Number(delta));
      return updateProduct(productId, { stock_qty: nextStock });
    },
    [products, updateProduct]
  );

  const addProduct = useCallback(
    async (newProd) => {
      const payload = {
        name: newProd.name.trim(),
        category: newProd.category?.trim() || 'General',
        unit: newProd.unit?.trim() || 'piece',
        retail_price: round2(Math.max(0, Number(newProd.retail_price || 0))),
        wholesale_price: round2(Math.max(0, Number(newProd.wholesale_price || 0))),
        min_wholesale_qty: Math.max(1, Math.floor(Number(newProd.min_wholesale_qty || 1))),
        stock_qty: Math.max(0, Math.floor(Number(newProd.stock_qty || 0))),
        gst_rate: Math.max(0, Math.min(28, Number(newProd.gst_rate ?? 18))),
        image_url: newProd.image_url?.trim() || null,
      };

      if (!isSupabaseConfigured || !supabase) {
        const created = { id: `demo-prod-${Date.now()}`, ...payload };
        const nextProducts = [...products, created].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        setProducts(nextProducts);
        localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(nextProducts));
        notifyDemoTabs();
        return created;
      }

      const { data, error: err } = await supabase
        .from('products')
        .insert([payload])
        .select()
        .single();
      if (err) throw err;

      setProducts((prev) =>
        prev.some((p) => p.id === data.id)
          ? prev
          : [...prev, data].sort((a, b) => a.name.localeCompare(b.name))
      );
      return data;
    },
    [products, notifyDemoTabs]
  );

  const resetDemoData = useCallback(() => {
    if (isSupabaseConfigured) return;
    localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(MOCK_PRODUCTS));
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(MOCK_ORDERS));
    setProducts(MOCK_PRODUCTS);
    setOrders(MOCK_ORDERS);
    setCart([]);
    notifyDemoTabs();
    pushToast('Demo inventory and orders reset to defaults.', 'info');
  }, [notifyDemoTabs, pushToast]);

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        loading,
        error,
        realtimeStatus,
        isDemoMode: !isSupabaseConfigured,
        isSupabaseConfigured,
        refreshAll,
        resetDemoData,
        cart,
        cartItems,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateProduct,
        adjustStock,
        addProduct,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
