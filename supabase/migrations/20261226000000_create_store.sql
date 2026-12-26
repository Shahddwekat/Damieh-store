-- Damieh store: tables and security rules.
-- Runs as one block: if anything fails, nothing is saved.
begin;

-- ---------- Admins ----------

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Kept outside the public schema so it can't be called from the website
create schema if not exists private;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- ---------- Products ----------

create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(trim(name)) > 0),
  sort_order int not null default 0,
  is_visible boolean not null default true
);

create table public.products (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(trim(name)) > 0),
  description text not null default '',
  material text,
  price numeric(10, 2) not null check (price > 0),
  sale_price numeric(10, 2) check (sale_price > 0 and sale_price < price),
  made_to_order boolean not null default false,
  -- Products are hidden instead of deleted, so old orders stay correct
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- One product can be in several categories
create table public.product_categories (
  product_id bigint not null references public.products (id) on delete cascade,
  category_id bigint not null references public.categories (id) on delete cascade,
  primary key (product_id, category_id)
);

create index on public.product_categories (category_id);

-- Every product has at least one row here, because stock lives here.
-- A product without options has one row with no color and no size.
create table public.product_variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  color_name text,
  color_hex text check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  size text,
  stock int not null default 0 check (stock >= 0),
  sort_order int not null default 0,
  unique nulls not distinct (product_id, color_name, size)
);

create table public.product_images (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  path text not null,
  alt text not null default '',
  sort_order int not null default 0
);

create index on public.product_images (product_id);

-- ---------- Delivery ----------

create table public.delivery_regions (
  id bigint generated always as identity primary key,
  name text not null unique,
  fee numeric(10, 2) check (fee >= 0),
  estimated_time text,
  sort_order int not null default 0,
  is_enabled boolean not null default false,
  -- A region can't be switched on before its fee is set
  check (not is_enabled or fee is not null)
);

create table public.delivery_cities (
  id bigint generated always as identity primary key,
  region_id bigint not null references public.delivery_regions (id) on delete cascade,
  name text not null,
  -- Empty means: use the region's fee
  fee numeric(10, 2) check (fee >= 0),
  is_enabled boolean not null default true,
  unique (region_id, name)
);

-- ---------- Orders ----------

create sequence public.order_number_seq start 1001;

create table public.orders (
  -- Random id, so nobody can guess another customer's order
  id uuid primary key default gen_random_uuid(),
  order_number bigint not null unique default nextval('public.order_number_seq'),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  source text not null default 'website' check (source in ('website', 'whatsapp')),
  customer_name text not null,
  phone text not null,
  alternative_phone text,
  region_name text not null,
  city text not null,
  address text not null,
  landmark text,
  notes text,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  delivery_fee numeric(10, 2) not null check (delivery_fee >= 0),
  total numeric(10, 2) generated always as (subtotal + delivery_fee) stored,
  created_at timestamptz not null default now()
);

alter sequence public.order_number_seq owned by public.orders.order_number;
create index on public.orders (created_at desc);

-- Names and prices are copied, so changing a product never changes old orders
create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id bigint references public.product_variants (id) on delete set null,
  product_name text not null,
  color_name text,
  size text,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0)
);

create index on public.order_items (order_id);
create index on public.order_items (variant_id);

-- ---------- Store settings (always one row) ----------

create table public.store_settings (
  id int primary key default 1 check (id = 1),
  hero_title text not null,
  hero_text text not null,
  announcement text,
  whatsapp_number text check (whatsapp_number ~ '^[0-9]{8,15}$'),
  instagram_url text,
  tiktok_url text
);

-- ---------- Security ----------

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.delivery_regions enable row level security;
alter table public.delivery_cities enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

-- Start from zero, then allow only what is needed
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

grant select on
  public.categories, public.products, public.product_categories,
  public.product_variants, public.product_images, public.delivery_regions,
  public.delivery_cities, public.store_settings
to anon, authenticated;

grant insert, update, delete on
  public.categories, public.products, public.product_categories,
  public.product_variants, public.product_images, public.delivery_regions,
  public.delivery_cities
to authenticated;

grant update on public.store_settings to authenticated;
grant select, insert, update on public.orders, public.order_items to authenticated;
grant usage on all sequences in schema public to authenticated;
grant select on public.admins to authenticated;

-- Everyone can see what is visible in the store
create policy "Public reads visible categories" on public.categories
  for select to anon, authenticated using (is_visible);
create policy "Public reads visible products" on public.products
  for select to anon, authenticated using (is_visible);
create policy "Public reads categories of visible products" on public.product_categories
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_visible));
create policy "Public reads variants of visible products" on public.product_variants
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_visible));
create policy "Public reads images of visible products" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_visible));
create policy "Public reads enabled regions" on public.delivery_regions
  for select to anon, authenticated using (is_enabled);
create policy "Public reads enabled cities" on public.delivery_cities
  for select to anon, authenticated using (is_enabled);
create policy "Public reads store settings" on public.store_settings
  for select to anon, authenticated using (true);

-- Only admins can change things or see orders
create policy "Admins manage categories" on public.categories
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage products" on public.products
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage product categories" on public.product_categories
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage variants" on public.product_variants
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage images" on public.product_images
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage regions" on public.delivery_regions
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage cities" on public.delivery_cities
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage orders" on public.orders
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins manage order items" on public.order_items
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins update store settings" on public.store_settings
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins see their own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

commit;
