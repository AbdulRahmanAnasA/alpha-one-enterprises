import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isPlaceholder = (val) =>
  !val ||
  val.includes('your-project-id') ||
  val.includes('your-supabase-anon-key') ||
  val === 'undefined';

export const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseAnonKey) &&
  supabaseUrl.startsWith('http');

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

/**
 * Fallback seed dataset used ONLY when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
 * are not configured yet. Mirrors supabase/schema.sql so the demo runs smoothly
 * right out of the box without crashing.
 */
export const MOCK_PRODUCTS = [
  {
    id: 'demo-prod-1',
    name: '500ml PET Juice Bottle',
    category: 'Bottles & Jars',
    unit: 'piece',
    retail_price: 8.0,
    wholesale_price: 5.5,
    min_wholesale_qty: 100,
    stock_qty: 1250,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-2',
    name: '250ml Food Container with Lid',
    category: 'Food Containers',
    unit: 'piece',
    retail_price: 6.5,
    wholesale_price: 4.25,
    min_wholesale_qty: 100,
    stock_qty: 1800,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-3',
    name: '750ml Microwave Safe Container',
    category: 'Food Containers',
    unit: 'piece',
    retail_price: 12.0,
    wholesale_price: 8.5,
    min_wholesale_qty: 100,
    stock_qty: 940,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-4',
    name: 'Kraft Paper Carry Bag (Medium)',
    category: 'Carry Bags',
    unit: 'piece',
    retail_price: 7.0,
    wholesale_price: 4.8,
    min_wholesale_qty: 50,
    stock_qty: 620,
    gst_rate: 12,
    image_url:
      'https://images.unsplash.com/photo-1591375275743-d3043bc1f069?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-5',
    name: 'Aluminium Foil Roll 9m',
    category: 'Wraps & Foils',
    unit: 'roll',
    retail_price: 65.0,
    wholesale_price: 48.0,
    min_wholesale_qty: 20,
    stock_qty: 185,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-6',
    name: 'Plastic Drinking Straws (Pack of 100)',
    category: 'Disposables',
    unit: 'pack',
    retail_price: 45.0,
    wholesale_price: 32.0,
    min_wholesale_qty: 25,
    stock_qty: 310,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-7',
    name: 'Cling Film Food Wrap (300m)',
    category: 'Wraps & Foils',
    unit: 'roll',
    retail_price: 295.0,
    wholesale_price: 235.0,
    min_wholesale_qty: 10,
    stock_qty: 42,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-prod-8',
    name: 'Disposable Juice Cup 300ml',
    category: 'Disposables',
    unit: 'piece',
    retail_price: 4.5,
    wholesale_price: 2.9,
    min_wholesale_qty: 200,
    stock_qty: 2400,
    gst_rate: 18,
    image_url:
      'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80',
  },
];

export const MOCK_ORDERS = [
  {
    id: 'demo-order-1',
    invoice_no: 'AOE-ON-1001',
    source: 'online',
    customer_name: 'Fresh Squeeze Cafe',
    customer_phone: '9876543210',
    customer_address: 'Shop 14, MG Road, Bengaluru 560001',
    subtotal: 790.0,
    gst_amount: 127.8,
    total_amount: 917.8,
    payment_method: 'UPI',
    status: 'completed',
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    order_items: [
      {
        id: 'demo-item-1',
        order_id: 'demo-order-1',
        product_id: 'demo-prod-1',
        product_name: '500ml PET Juice Bottle',
        qty: 100,
        unit_price: 5.5,
        line_total: 550.0,
      },
      {
        id: 'demo-item-2',
        order_id: 'demo-order-1',
        product_id: 'demo-prod-4',
        product_name: 'Kraft Paper Carry Bag (Medium)',
        qty: 50,
        unit_price: 4.8,
        line_total: 240.0,
      },
    ],
  },
  {
    id: 'demo-order-2',
    invoice_no: 'AOE-POS-1002',
    source: 'pos_billing',
    customer_name: 'Walk-in Customer',
    customer_phone: '9845011223',
    customer_address: 'Counter Sale',
    subtotal: 325.0,
    gst_amount: 58.5,
    total_amount: 383.5,
    payment_method: 'Cash',
    status: 'completed',
    created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    order_items: [
      {
        id: 'demo-item-3',
        order_id: 'demo-order-2',
        product_id: 'demo-prod-5',
        product_name: 'Aluminium Foil Roll 9m',
        qty: 5,
        unit_price: 65.0,
        line_total: 325.0,
      },
    ],
  },
];
