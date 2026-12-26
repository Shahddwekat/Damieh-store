-- Lets the dashboard save products and upload their photos.
begin;

-- ---------- Photos ----------

insert into storage.buckets
  (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg']);

create policy "Admins see product photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));
create policy "Admins upload product photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));
create policy "Admins delete product photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

-- ---------- Saving a product ----------

-- Checked once at the end, so two options can swap their values
alter table public.product_variants
  drop constraint product_variants_product_id_color_name_size_key;
alter table public.product_variants
  add constraint product_variants_unique_option
  unique nulls not distinct (product_id, color_name, size)
  deferrable initially deferred;

-- Saves the product, its options, categories and photos together.
-- Runs with the admin's own permissions, so the security rules still apply.
create function public.save_product(p_id bigint, p_product jsonb)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint := p_id;
begin
  if v_id is null then
    insert into public.products
      (slug, name, description, material, price, sale_price, made_to_order, is_visible)
    values (
      'p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
      p_product ->> 'name',
      p_product ->> 'description',
      nullif(p_product ->> 'material', ''),
      (p_product ->> 'price')::numeric,
      (p_product ->> 'salePrice')::numeric,
      (p_product ->> 'madeToOrder')::boolean,
      (p_product ->> 'isVisible')::boolean
    )
    returning id into v_id;
  else
    update public.products set
      name = p_product ->> 'name',
      description = p_product ->> 'description',
      material = nullif(p_product ->> 'material', ''),
      price = (p_product ->> 'price')::numeric,
      sale_price = (p_product ->> 'salePrice')::numeric,
      made_to_order = (p_product ->> 'madeToOrder')::boolean,
      is_visible = (p_product ->> 'isVisible')::boolean
    where id = v_id;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;
  end if;

  delete from public.product_categories where product_id = v_id;
  insert into public.product_categories (product_id, category_id)
  select v_id, value::bigint
  from jsonb_array_elements_text(p_product -> 'categoryIds');

  delete from public.product_images where product_id = v_id;
  insert into public.product_images (product_id, path, alt, sort_order)
  select v_id, path, p_product ->> 'name', position
  from jsonb_array_elements_text(p_product -> 'images')
    with ordinality as image (path, position);

  -- Options that were removed from the form
  delete from public.product_variants
  where product_id = v_id
    and id not in (
      select (option ->> 'id')::bigint
      from jsonb_array_elements(p_product -> 'variants') as option
      where option ->> 'id' is not null
    );

  -- Adds only the difference, so an order that came in while the form
  -- was open is not lost
  update public.product_variants as variant set
    color_name = option.value ->> 'color',
    color_hex = option.value ->> 'hex',
    size = option.value ->> 'size',
    stock = greatest(0, variant.stock
      + (option.value ->> 'stock')::int
      - (option.value ->> 'originalStock')::int),
    sort_order = option.position
  from jsonb_array_elements(p_product -> 'variants')
    with ordinality as option (value, position)
  where variant.id = (option.value ->> 'id')::bigint
    and variant.product_id = v_id;

  insert into public.product_variants
    (product_id, color_name, color_hex, size, stock, sort_order)
  select
    v_id, option.value ->> 'color', option.value ->> 'hex',
    option.value ->> 'size', (option.value ->> 'stock')::int, option.position
  from jsonb_array_elements(p_product -> 'variants')
    with ordinality as option (value, position)
  where option.value ->> 'id' is null;

  return v_id;
end;
$$;

revoke all on function public.save_product(bigint, jsonb) from public, anon;
grant execute on function public.save_product(bigint, jsonb) to authenticated;

commit;
