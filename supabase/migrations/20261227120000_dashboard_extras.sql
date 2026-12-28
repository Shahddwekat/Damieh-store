-- Dashboard: delivery, categories, settings, coupons, order editing, numbers.
-- Runs as one block: if anything fails, nothing is saved.
begin;

-- ---------- Settings ----------

alter table public.store_settings
  add column low_stock_limit int not null default 2
  check (low_stock_limit between 0 and 100);

-- ---------- Delivery ----------

-- Checked once at the end, so two regions can swap their names
alter table public.delivery_regions drop constraint delivery_regions_name_key;
alter table public.delivery_regions
  add constraint delivery_regions_name_key unique (name)
  deferrable initially deferred;

-- Saves all regions and cities together. Regions missing from the list are
-- deleted. Old orders keep their region's name and fee.
create function public.save_delivery(p_regions jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_region record;
  v_id bigint;
begin
  delete from public.delivery_regions
  where id not in (
    select (region ->> 'id')::bigint
    from jsonb_array_elements(p_regions) as region
    where region ->> 'id' is not null
  );

  for v_region in
    select value, position
    from jsonb_array_elements(p_regions) with ordinality as region (value, position)
  loop
    v_id := (v_region.value ->> 'id')::bigint;

    if v_id is null then
      insert into public.delivery_regions
        (name, fee, estimated_time, is_enabled, sort_order)
      values (
        v_region.value ->> 'name',
        (v_region.value ->> 'fee')::numeric,
        nullif(v_region.value ->> 'estimatedTime', ''),
        (v_region.value ->> 'isEnabled')::boolean,
        v_region.position
      )
      returning id into v_id;
    else
      update public.delivery_regions set
        name = v_region.value ->> 'name',
        fee = (v_region.value ->> 'fee')::numeric,
        estimated_time = nullif(v_region.value ->> 'estimatedTime', ''),
        is_enabled = (v_region.value ->> 'isEnabled')::boolean,
        sort_order = v_region.position
      where id = v_id;

      if not found then
        raise exception 'DELIVERY_CHANGED';
      end if;
    end if;

    delete from public.delivery_cities where region_id = v_id;
    insert into public.delivery_cities (region_id, name, fee)
    select v_id, city ->> 'name', (city ->> 'fee')::numeric
    from jsonb_array_elements(v_region.value -> 'cities') as city;
  end loop;
end;
$$;

-- ---------- Categories ----------

-- Saves all categories together. One that still has products can't be deleted.
create function public.save_categories(p_categories jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_removed bigint[];
begin
  select coalesce(array_agg(id), '{}') into v_removed
  from public.categories
  where id not in (
    select (category ->> 'id')::bigint
    from jsonb_array_elements(p_categories) as category
    where category ->> 'id' is not null
  );

  if exists (
    select 1 from public.product_categories where category_id = any (v_removed)
  ) then
    raise exception 'CATEGORY_HAS_PRODUCTS';
  end if;

  delete from public.categories where id = any (v_removed);

  update public.categories as category set
    name = item.value ->> 'name',
    is_visible = (item.value ->> 'isVisible')::boolean,
    sort_order = item.position
  from jsonb_array_elements(p_categories) with ordinality as item (value, position)
  where category.id = (item.value ->> 'id')::bigint;

  insert into public.categories (slug, name, is_visible, sort_order)
  select
    'c-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
    item.value ->> 'name', (item.value ->> 'isVisible')::boolean, item.position
  from jsonb_array_elements(p_categories) with ordinality as item (value, position)
  where item.value ->> 'id' is null;
end;
$$;

-- ---------- Coupons ----------

create table public.coupons (
  id bigint generated always as identity primary key,
  code text not null unique check (code ~ '^[A-Z0-9_-]{3,20}$'),
  kind text not null check (kind in ('percent', 'fixed')),
  value numeric(10, 2) not null check (value > 0),
  min_subtotal numeric(10, 2) not null default 0 check (min_subtotal >= 0),
  -- Empty means: no limit
  max_uses int check (max_uses > 0),
  used int not null default 0 check (used >= 0),
  -- The last day the code works
  ends_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or (value <= 100 and value = trunc(value)))
);

alter table public.coupons enable row level security;
revoke all on public.coupons from anon, authenticated;
grant select, insert, update, delete on public.coupons to authenticated;

create policy "Admins manage coupons" on public.coupons
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Discounts are whole shekels, because customers pay in cash.
-- src/lib/money.ts has the same rule for the page.
create function private.get_discount(p_kind text, p_value numeric, p_subtotal numeric)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case
    when p_kind = 'percent' then least(round(p_subtotal * p_value / 100), p_subtotal)
    when p_kind = 'fixed' then least(p_value, p_subtotal)
    else 0
  end;
$$;

create function private.is_coupon_usable(p_coupon public.coupons)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_coupon.is_active
    and (p_coupon.max_uses is null or p_coupon.used < p_coupon.max_uses)
    and (
      p_coupon.ends_on is null
      or p_coupon.ends_on >= (now() at time zone 'Asia/Hebron')::date
    );
$$;

revoke all on function private.get_discount(text, numeric, numeric) from public;
revoke all on function private.is_coupon_usable(public.coupons) from public;
grant execute on function private.get_discount(text, numeric, numeric) to authenticated;

-- Customers can check a code they already know, but never see the list
create function public.check_coupon(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', coupon.code,
    'kind', coupon.kind,
    'value', coupon.value,
    'minSubtotal', coupon.min_subtotal
  )
  from public.coupons as coupon
  where coupon.code = upper(trim(p_code)) and private.is_coupon_usable(coupon);
$$;

-- The checkout hides the code box when there is nothing to use in it
create function public.has_coupons()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.coupons as coupon where private.is_coupon_usable(coupon)
  );
$$;

-- ---------- Orders with a discount ----------

-- The coupon is copied, so changing or deleting it never changes old orders
alter table public.orders
  add column discount numeric(10, 2) not null default 0 check (discount >= 0),
  add column coupon_code text,
  add column coupon_kind text,
  add column coupon_value numeric(10, 2);

-- The total now takes the discount away. It is calculated, so nothing is lost.
alter table public.orders drop column total;
alter table public.orders
  add column total numeric(10, 2)
  generated always as (subtotal + delivery_fee - discount) stored;

-- The same checkout function as before, plus the coupon
drop function public.place_order(uuid, jsonb, jsonb, numeric);

create function public.place_order(
  p_request_id uuid,
  p_customer jsonb,
  p_items jsonb,
  p_expected_total numeric,
  p_coupon text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_region public.delivery_regions;
  v_city text := trim(coalesce(p_customer ->> 'city', ''));
  v_phone text := coalesce(p_customer ->> 'phone', '');
  v_fee numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_wanted int;
  v_found int := 0;
  v_line record;
  v_code text := upper(trim(coalesce(p_coupon, '')));
  v_coupon public.coupons;
  v_discount numeric(10, 2) := 0;
begin
  if p_request_id is null then
    raise exception 'INVALID_ORDER';
  end if;

  -- The same request waits here, then gets the order that was already made
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));

  select id into v_order_id from public.orders where request_id = p_request_id;
  if found then
    return v_order_id;
  end if;

  -- Checked here too, because the website is not the only way to call this
  if length(trim(coalesce(p_customer ->> 'name', ''))) not between 2 and 80
    or v_phone !~ '^(\+?97[02]|0)5[0-9]{8}$'
    or coalesce(nullif(p_customer ->> 'alternativePhone', ''), '0500000000')
      !~ '^(\+?97[02]|0)5[0-9]{8}$'
    or length(v_city) not between 2 and 60
    or length(trim(coalesce(p_customer ->> 'address', ''))) not between 5 and 300
    or length(coalesce(p_customer ->> 'landmark', '')) > 150
    or length(coalesce(p_customer ->> 'notes', '')) > 500
    or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) not between 1 and 50
    or exists (
      select 1 from jsonb_array_elements(p_items) as item
      where coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]?$'
    )
  then
    raise exception 'INVALID_ORDER';
  end if;

  -- A simple stop for repeated fake orders
  if (
    select count(*) from public.orders
    where phone = v_phone and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'TOO_MANY_ORDERS';
  end if;

  -- Delivery fee: the city's own fee if it has one, otherwise the region's
  select * into v_region from public.delivery_regions
  where id::text = p_customer ->> 'regionId' and is_enabled;
  if not found then
    raise exception 'REGION_UNAVAILABLE';
  end if;

  v_fee := v_region.fee;

  if exists (
    select 1 from public.delivery_cities
    where region_id = v_region.id and is_enabled
  ) then
    select coalesce(fee, v_region.fee) into v_fee
    from public.delivery_cities
    where region_id = v_region.id and is_enabled and name = v_city;
    if not found then
      raise exception 'REGION_UNAVAILABLE';
    end if;
  end if;

  insert into public.orders (
    request_id, customer_name, phone, alternative_phone, region_name,
    city, address, landmark, notes, subtotal, delivery_fee
  ) values (
    p_request_id,
    trim(p_customer ->> 'name'),
    v_phone,
    nullif(p_customer ->> 'alternativePhone', ''),
    v_region.name,
    v_city,
    trim(p_customer ->> 'address'),
    nullif(trim(coalesce(p_customer ->> 'landmark', '')), ''),
    nullif(trim(coalesce(p_customer ->> 'notes', '')), ''),
    0,
    v_fee
  )
  returning id into v_order_id;

  select count(distinct (item ->> 'slug', item ->> 'color', item ->> 'size'))
  into v_wanted
  from jsonb_array_elements(p_items) as item;

  -- "for update" makes a second customer wait, so the last piece sells once
  for v_line in
    select
      variant.id, variant.stock, variant.color_name, variant.size,
      product.name, product.made_to_order,
      coalesce(product.sale_price, product.price) as unit_price,
      wanted.quantity
    from (
      select
        item ->> 'slug' as slug,
        item ->> 'color' as color,
        item ->> 'size' as size,
        sum((item ->> 'quantity')::int)::int as quantity
      from jsonb_array_elements(p_items) as item
      group by 1, 2, 3
    ) as wanted
    join public.products as product
      on product.slug = wanted.slug and product.is_visible
    join public.product_variants as variant
      on variant.product_id = product.id
      and variant.color_name is not distinct from wanted.color
      and variant.size is not distinct from wanted.size
    order by variant.id
    for update of variant
  loop
    if v_line.quantity > v_line.stock then
      raise exception 'OUT_OF_STOCK';
    end if;

    insert into public.order_items (
      order_id, variant_id, product_name, color_name, size, unit_price, quantity
    ) values (
      v_order_id, v_line.id, v_line.name, v_line.color_name, v_line.size,
      v_line.unit_price, v_line.quantity
    );

    -- Made-to-order pieces are not taken from the shelf
    if not v_line.made_to_order then
      update public.product_variants
      set stock = stock - v_line.quantity
      where id = v_line.id;
    end if;

    v_subtotal := v_subtotal + v_line.unit_price * v_line.quantity;
    v_found := v_found + 1;
  end loop;

  if v_found <> v_wanted then
    raise exception 'OUT_OF_STOCK';
  end if;

  if v_code <> '' then
    -- The lock stops two customers from sharing the last use
    select * into v_coupon from public.coupons where code = v_code for update;
    if not found
      or not private.is_coupon_usable(v_coupon)
      or v_subtotal < v_coupon.min_subtotal
    then
      raise exception 'COUPON_INVALID';
    end if;

    v_discount := private.get_discount(v_coupon.kind, v_coupon.value, v_subtotal);
    update public.coupons set used = used + 1 where id = v_coupon.id;
  end if;

  -- The customer must pay exactly what she saw on the page
  if v_subtotal + v_fee - v_discount is distinct from round(p_expected_total, 2) then
    raise exception 'PRICE_CHANGED';
  end if;

  update public.orders set
    subtotal = v_subtotal,
    discount = v_discount,
    coupon_code = v_coupon.code,
    coupon_kind = v_coupon.kind,
    coupon_value = v_coupon.value
  where id = v_order_id;

  return v_order_id;
end;
$$;

-- For the confirmation page: only the order, never the phone or address
create or replace function public.get_order_summary(p_order_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'orderNumber', orders.order_number,
    'subtotal', orders.subtotal,
    'deliveryFee', orders.delivery_fee,
    'discount', orders.discount,
    'total', orders.total,
    'items', (
      select jsonb_agg(
        jsonb_build_object(
          'name', items.product_name,
          'color', items.color_name,
          'size', items.size,
          'price', items.unit_price,
          'quantity', items.quantity
        )
        order by items.id
      )
      from public.order_items as items
      where items.order_id = orders.id
    )
  )
  from public.orders as orders
  where orders.id = p_order_id;
$$;

-- Same as before, plus: a cancelled order gives its coupon use back
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current text;
  v_coupon text;
begin
  -- The lock stops two clicks from returning the same pieces twice
  select status, coupon_code into v_current, v_coupon
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_current = p_status then
    return;
  end if;

  if v_current = 'cancelled' then
    raise exception 'ORDER_CANCELLED';
  end if;

  if p_status = 'cancelled' then
    -- Made-to-order pieces never left the shelf, so they don't come back
    update public.product_variants as variant
    set stock = variant.stock + item.quantity
    from (
      select variant_id, sum(quantity)::int as quantity
      from public.order_items
      where order_id = p_order_id
      group by variant_id
    ) as item, public.products as product
    where variant.id = item.variant_id
      and product.id = variant.product_id
      and not product.made_to_order;

    update public.coupons set used = greatest(0, used - 1) where code = v_coupon;
  end if;

  update public.orders set status = p_status where id = p_order_id;
end;
$$;

-- ---------- Editing an order ----------

grant delete on public.order_items to authenticated;

-- Changes an order before it ships, and moves the stock with it.
-- Pieces already in the order keep their price. New ones get today's price.
create function public.update_order(
  p_order_id uuid,
  p_details jsonb,
  p_items jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order public.orders;
  v_subtotal numeric(10, 2);
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.status not in ('new', 'confirmed') then
    raise exception 'ORDER_CLOSED';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) not between 1 and 50
  then
    raise exception 'INVALID_ORDER';
  end if;

  -- Every old line must still be there, on an option of the same product
  if exists (
    select 1
    from jsonb_array_elements(p_items) as item
    left join public.order_items as line
      on line.id = (item ->> 'id')::bigint and line.order_id = p_order_id
    left join public.product_variants as old_variant
      on old_variant.id = line.variant_id
    left join public.product_variants as new_variant
      on new_variant.id = (item ->> 'variantId')::bigint
    where case
      when item ->> 'id' is null then new_variant.id is null
      when line.id is null then true
      -- The option was deleted from the store, so this line can't change
      when line.variant_id is null then
        item ->> 'variantId' is not null
        or (item ->> 'quantity')::int <> line.quantity
      else new_variant.product_id is distinct from old_variant.product_id
    end
  ) then
    raise exception 'ORDER_CHANGED';
  end if;

  -- Locked in the same order as the checkout, so they never block each other
  perform 1 from public.product_variants
  where id in (
    select variant_id from public.order_items where order_id = p_order_id
    union
    select (item ->> 'variantId')::bigint from jsonb_array_elements(p_items) as item
  )
  order by id
  for update;

  -- Only the difference moves, and stock can never go below zero
  begin
    update public.product_variants as variant
    set stock = variant.stock - change.quantity
    from (
      select variant_id, sum(quantity)::int as quantity
      from (
        select (item ->> 'variantId')::bigint as variant_id,
          (item ->> 'quantity')::int as quantity
        from jsonb_array_elements(p_items) as item
        union all
        select variant_id, -quantity
        from public.order_items
        where order_id = p_order_id
      ) as both_sides
      where variant_id is not null
      group by variant_id
    ) as change, public.products as product
    where variant.id = change.variant_id
      and change.quantity <> 0
      and product.id = variant.product_id
      and not product.made_to_order;
  exception when check_violation then
    raise exception 'OUT_OF_STOCK';
  end;

  delete from public.order_items
  where order_id = p_order_id
    and id not in (
      select (item ->> 'id')::bigint
      from jsonb_array_elements(p_items) as item
      where item ->> 'id' is not null
    );

  update public.order_items as line set
    variant_id = variant.id,
    color_name = variant.color_name,
    size = variant.size,
    quantity = (item ->> 'quantity')::int
  from jsonb_array_elements(p_items) as item, public.product_variants as variant
  where line.id = (item ->> 'id')::bigint
    and line.order_id = p_order_id
    and variant.id = (item ->> 'variantId')::bigint;

  insert into public.order_items (
    order_id, variant_id, product_name, color_name, size, unit_price, quantity
  )
  select
    p_order_id, variant.id, product.name, variant.color_name, variant.size,
    coalesce(product.sale_price, product.price), (item ->> 'quantity')::int
  from jsonb_array_elements(p_items) as item
  join public.product_variants as variant
    on variant.id = (item ->> 'variantId')::bigint
  join public.products as product on product.id = variant.product_id
  where item ->> 'id' is null;

  select sum(unit_price * quantity) into v_subtotal
  from public.order_items
  where order_id = p_order_id;

  update public.orders set
    customer_name = p_details ->> 'name',
    phone = p_details ->> 'phone',
    alternative_phone = nullif(p_details ->> 'alternativePhone', ''),
    region_name = p_details ->> 'regionName',
    city = p_details ->> 'city',
    address = p_details ->> 'address',
    landmark = nullif(p_details ->> 'landmark', ''),
    notes = nullif(p_details ->> 'notes', ''),
    delivery_fee = (p_details ->> 'deliveryFee')::numeric,
    subtotal = v_subtotal,
    discount = private.get_discount(coupon_kind, coupon_value, v_subtotal)
  where id = p_order_id;
end;
$$;

-- ---------- Numbers for the first page ----------

-- Sales are what the products brought in: no delivery, no cancelled orders
create function public.get_dashboard()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with recent as (
    select id, subtotal - discount as sales,
      created_at > now() - interval '7 days' as is_this_week
    from public.orders
    where status <> 'cancelled' and created_at > now() - interval '30 days'
  )
  select jsonb_build_object(
    'newOrders', (select count(*) from public.orders where status = 'new'),
    'toShip', (select count(*) from public.orders where status = 'confirmed'),
    'weekSales', (select coalesce(sum(sales), 0) from recent where is_this_week),
    'weekOrders', (select count(*) from recent where is_this_week),
    'monthSales', (select coalesce(sum(sales), 0) from recent),
    'monthOrders', (select count(*) from recent),
    'topProducts', (
      select coalesce(jsonb_agg(top order by top.quantity desc, top.name), '[]')
      from (
        select item.product_name as name, sum(item.quantity)::int as quantity
        from public.order_items as item
        join recent on recent.id = item.order_id
        group by item.product_name
        order by sum(item.quantity) desc, item.product_name
        limit 5
      ) as top
    ),
    'lowStock', (
      select coalesce(jsonb_agg(low order by low.stock, low.name, low.color, low.size), '[]')
      from (
        select product.id as "productId", product.name,
          variant.color_name as color, variant.size, variant.stock
        from public.product_variants as variant
        join public.products as product on product.id = variant.product_id
        where product.is_visible
          and not product.made_to_order
          and variant.stock <= (select low_stock_limit from public.store_settings where id = 1)
      ) as low
    )
  );
$$;

-- ---------- Who can call what ----------

revoke all on function public.place_order(uuid, jsonb, jsonb, numeric, text) from public;
revoke all on function public.check_coupon(text) from public;
revoke all on function public.has_coupons() from public;
grant execute on function public.place_order(uuid, jsonb, jsonb, numeric, text) to anon, authenticated;
grant execute on function public.check_coupon(text) to anon, authenticated;
grant execute on function public.has_coupons() to anon, authenticated;

revoke all on function public.save_delivery(jsonb) from public, anon;
revoke all on function public.save_categories(jsonb) from public, anon;
revoke all on function public.update_order(uuid, jsonb, jsonb) from public, anon;
revoke all on function public.get_dashboard() from public, anon;
grant execute on function public.save_delivery(jsonb) to authenticated;
grant execute on function public.save_categories(jsonb) to authenticated;
grant execute on function public.update_order(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.get_dashboard() to authenticated;

commit;
