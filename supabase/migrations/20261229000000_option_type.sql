-- What the second option of a product means: a size, or a phone model.
-- Made as one block: if anything fails, nothing is saved.
begin;

alter table public.products
  add column option_type text not null default 'size'
  check (option_type in ('size', 'model'));

-- Products that are already in the phone cases category
update public.products set option_type = 'model'
where id in (
  select link.product_id
  from public.product_categories as link
  join public.categories as category on category.id = link.category_id
  where category.slug = 'phone-cases'
);

-- save_product keeps working as before. This one also saves the option type,
-- in the same step.
create function public.save_product_with_type(p_id bigint, p_product jsonb)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
begin
  v_id := public.save_product(p_id, p_product);
  update public.products
  set option_type = p_product ->> 'optionType'
  where id = v_id;
  return v_id;
end;
$$;

revoke all on function public.save_product_with_type(bigint, jsonb) from public, anon;
grant execute on function public.save_product_with_type(bigint, jsonb) to authenticated;

commit;
