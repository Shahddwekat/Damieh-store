-- Changes an order's status. Cancelling puts its pieces back in stock.
begin;

-- Runs with the admin's own permissions, so the security rules still apply
create function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current text;
begin
  -- The lock stops two clicks from returning the same pieces twice
  select status into v_current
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
    from public.order_items as item, public.products as product
    where item.order_id = p_order_id
      and variant.id = item.variant_id
      and product.id = variant.product_id
      and not product.made_to_order;
  end if;

  update public.orders set status = p_status where id = p_order_id;
end;
$$;

revoke all on function public.set_order_status(uuid, text) from public, anon;
grant execute on function public.set_order_status(uuid, text) to authenticated;

commit;
