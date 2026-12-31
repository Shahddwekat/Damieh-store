-- Deleting products, and a reminder about the ones that don't sell.
begin;

alter table public.store_settings
  add column stale_months int not null default 3
  check (stale_months between 1 and 24);

-- Deletes a product with its options and photo list, and answers with the
-- photo files, so the dashboard can remove them too. Old orders keep the name
-- and price, because they have their own copy.
create function public.delete_product(p_id bigint)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_photos text[];
begin
  -- The checkout locks the same rows, so an order can't slip in meanwhile
  perform 1 from public.product_variants
  where product_id = p_id
  order by id
  for update;

  if exists (
    select 1
    from public.order_items as item
    join public.product_variants as variant on variant.id = item.variant_id
    join public.orders on orders.id = item.order_id
    where variant.product_id = p_id
      and orders.status in ('new', 'confirmed', 'shipped')
  ) then
    raise exception 'PRODUCT_IN_ORDER';
  end if;

  select coalesce(array_agg(path), '{}') into v_photos
  from public.product_images
  where product_id = p_id;

  delete from public.products where id = p_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  return v_photos;
end;
$$;

-- Products that customers can see, but nobody bought for some months
create function public.get_stale_products()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with settings as (
    select now() - make_interval(months => stale_months) as since
    from public.store_settings
    where id = 1
  ),
  stale as (
    select
      product.id,
      product.name,
      product.price,
      product.sale_price as "salePrice",
      (
        select image.path from public.product_images as image
        where image.product_id = product.id
        order by image.sort_order limit 1
      ) as image,
      (
        -- By name too, because an option that was removed leaves its orders
        select max(orders.created_at)
        from public.order_items as item
        join public.orders on orders.id = item.order_id
        left join public.product_variants as variant
          on variant.id = item.variant_id
        where orders.status <> 'cancelled'
          and (
            variant.product_id = product.id
            or (item.variant_id is null and item.product_name = product.name)
          )
      ) as "lastSold"
    from public.products as product, settings
    where product.is_visible and product.created_at < settings.since
  )
  select coalesce(
    jsonb_agg(stale order by stale."lastSold" nulls first, stale.id), '[]'
  )
  from stale, settings
  where stale."lastSold" is null or stale."lastSold" < settings.since;
$$;

revoke all on function public.delete_product(bigint) from public, anon;
revoke all on function public.get_stale_products() from public, anon;
grant execute on function public.delete_product(bigint) to authenticated;
grant execute on function public.get_stale_products() to authenticated;

commit;
