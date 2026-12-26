-- ============================================================================
-- Alpha One Enterprises — Unified Online Store & Billing POS Demo Schema
-- Run this entire script in your Supabase Project -> SQL Editor -> New Query
-- ============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PRODUCTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  unit text not null default 'piece',
  retail_price numeric(12, 2) not null check (retail_price >= 0),
  wholesale_price numeric(12, 2) not null check (wholesale_price >= 0),
  min_wholesale_qty integer not null default 50 check (min_wholesale_qty >= 1),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  gst_rate numeric(5, 2) not null default 18 check (gst_rate >= 0 and gst_rate <= 28),
  image_url text
);

-- ----------------------------------------------------------------------------
-- 2. ORDERS TABLE (Stores BOTH Online Orders and POS Counter Bills)
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_no text unique not null,
  source text not null check (source in ('online', 'pos_billing')),
  customer_name text,
  customer_phone text,
  customer_address text,
  subtotal numeric(12, 2) not null default 0,
  gst_amount numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null default 0,
  payment_method text,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. ORDER ITEMS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  qty integer not null check (qty > 0),
  unit_price numeric(12, 2) not null,
  line_total numeric(12, 2) not null
);

-- Helpful indexes for fast POS lookup & sales history
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_source on public.orders (source);
create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- Optional atomic stock decrement helper (prevents negative stock race conditions)
create or replace function public.decrement_product_stock(p_product_id uuid, p_qty integer)
returns public.products
language plpgsql
security definer
as $$
declare
  v_row public.products;
begin
  update public.products
  set stock_qty = greatest(stock_qty - p_qty, 0)
  where id = p_product_id
  returning * into v_row;

  return v_row;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. ENABLE SUPABASE REALTIME ON `products` AND `orders`
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 5. DEMO ROW LEVEL SECURITY (RLS) POLICIES
-- WARNING: These policies are intentionally permissive for this DEMO app so
-- both the public storefront and the client-side POS can read/write without
-- Supabase Auth. For production, replace with strict authenticated staff
-- policies and server-side checkout verification (Edge Functions / RPC).
-- ----------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Demo allow all on products" on public.products;
create policy "Demo allow all on products"
  on public.products
  for all
  using (true)
  with check (true);

drop policy if exists "Demo allow all on orders" on public.orders;
create policy "Demo allow all on orders"
  on public.orders
  for all
  using (true)
  with check (true);

drop policy if exists "Demo allow all on order_items" on public.order_items;
create policy "Demo allow all on order_items"
  on public.order_items
  for all
  using (true)
  with check (true);

grant execute on function public.decrement_product_stock(uuid, integer) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. SEED DATA: 8 Realistic Indian Packing Material Products (Idempotent)
-- ----------------------------------------------------------------------------
insert into public.products (
  name, category, unit, retail_price, wholesale_price, min_wholesale_qty, stock_qty, gst_rate, image_url
)
select * from (
  values
    (
      '500ml PET Juice Bottle',
      'Bottles & Jars',
      'piece',
      8.00,
      5.50,
      100,
      1250,
      18,
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'
    ),
    (
      '250ml Food Container with Lid',
      'Food Containers',
      'piece',
      6.50,
      4.25,
      100,
      1800,
      18,
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80'
    ),
    (
      '750ml Microwave Safe Container',
      'Food Containers',
      'piece',
      12.00,
      8.50,
      100,
      940,
      18,
      'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=800&q=80'
    ),
    (
      'Kraft Paper Carry Bag (Medium)',
      'Carry Bags',
      'piece',
      7.00,
      4.80,
      50,
      620,
      12,
      'https://images.unsplash.com/photo-1591375275743-d3043bc1f069?auto=format&fit=crop&w=800&q=80'
    ),
    (
      'Aluminium Foil Roll 9m',
      'Wraps & Foils',
      'roll',
      65.00,
      48.00,
      20,
      185,
      18,
      'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=800&q=80'
    ),
    (
      'Plastic Drinking Straws (Pack of 100)',
      'Disposables',
      'pack',
      45.00,
      32.00,
      25,
      310,
      18,
      'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=800&q=80'
    ),
    (
      'Cling Film Food Wrap (300m)',
      'Wraps & Foils',
      'roll',
      295.00,
      235.00,
      10,
      42,
      18,
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
    ),
    (
      'Disposable Juice Cup 300ml',
      'Disposables',
      'piece',
      4.50,
      2.90,
      200,
      2400,
      18,
      'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80'
    )
) as seed(name, category, unit, retail_price, wholesale_price, min_wholesale_qty, stock_qty, gst_rate, image_url)
where not exists (
  select 1 from public.products p where p.name = seed.name
);

-- ----------------------------------------------------------------------------
-- Optional: Seed 2 sample historical orders so Sales History looks lively
-- ----------------------------------------------------------------------------
do $$
declare
  v_order1_id uuid;
  v_order2_id uuid;
  v_prod_bottle uuid;
  v_prod_bag uuid;
  v_prod_foil uuid;
begin
  if not exists (select 1 from public.orders where invoice_no = 'AOE-ON-1001') then
    select id into v_prod_bottle from public.products where name = '500ml PET Juice Bottle' limit 1;
    select id into v_prod_bag from public.products where name = 'Kraft Paper Carry Bag (Medium)' limit 1;

    insert into public.orders (
      invoice_no, source, customer_name, customer_phone, customer_address,
      subtotal, gst_amount, total_amount, payment_method, status, created_at
    ) values (
      'AOE-ON-1001', 'online', 'Fresh Squeeze Cafe', '9876543210', 'Shop 14, MG Road, Bengaluru 560001',
      790.00, 127.80, 917.80, 'UPI', 'completed', now() - interval '3 hours'
    ) returning id into v_order1_id;

    insert into public.order_items (order_id, product_id, product_name, qty, unit_price, line_total)
    values
      (v_order1_id, v_prod_bottle, '500ml PET Juice Bottle', 100, 5.50, 550.00),
      (v_order1_id, v_prod_bag, 'Kraft Paper Carry Bag (Medium)', 50, 4.80, 240.00);
  end if;

  if not exists (select 1 from public.orders where invoice_no = 'AOE-POS-1002') then
    select id into v_prod_foil from public.products where name = 'Aluminium Foil Roll 9m' limit 1;

    insert into public.orders (
      invoice_no, source, customer_name, customer_phone, customer_address,
      subtotal, gst_amount, total_amount, payment_method, status, created_at
    ) values (
      'AOE-POS-1002', 'pos_billing', 'Walk-in Customer', '9845011223', 'Counter Sale',
      325.00, 58.50, 383.50, 'Cash', 'completed', now() - interval '45 minutes'
    ) returning id into v_order2_id;

    insert into public.order_items (order_id, product_id, product_name, qty, unit_price, line_total)
    values
      (v_order2_id, v_prod_foil, 'Aluminium Foil Roll 9m', 5, 65.00, 325.00);
  end if;
end $$;
