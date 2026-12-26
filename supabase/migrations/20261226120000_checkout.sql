-- Checkout: saves an order safely, all in one step.
begin;

-- Sent by the checkout page, so pressing the button twice makes one order
alter table public.orders add column request_id uuid unique;

create function public.place_order(
  p_request_id uuid,
  p_customer jsonb,
  p_items jsonb,
  p_expected_total numeric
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

  -- The customer must pay exactly what she saw on the page
  if v_subtotal + v_fee is distinct from p_expected_total then
    raise exception 'PRICE_CHANGED';
  end if;

  update public.orders set subtotal = v_subtotal where id = v_order_id;

  return v_order_id;
end;
$$;

-- For the confirmation page: only the order, never the phone or address
create function public.get_order_summary(p_order_id uuid)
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

revoke all on function public.place_order(uuid, jsonb, jsonb, numeric) from public;
revoke all on function public.get_order_summary(uuid) from public;
grant execute on function public.place_order(uuid, jsonb, jsonb, numeric) to anon, authenticated;
grant execute on function public.get_order_summary(uuid) to anon, authenticated;

commit;
