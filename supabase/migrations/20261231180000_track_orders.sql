-- Customers can follow their order.
begin;

-- When the order reached each status, like {"confirmed": "2027-01-02T..."}
alter table public.orders
  add column status_times jsonb not null default '{}';

create function private.save_status_time()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.status_times := old.status_times || jsonb_build_object(new.status, now());
  return new;
end;
$$;

create trigger save_status_time
  before update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function private.save_status_time();

-- The same as before, plus the status and its times
create or replace function public.get_order_summary(p_order_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'orderNumber', orders.order_number,
    'status', orders.status,
    'createdAt', orders.created_at,
    'statusTimes', orders.status_times,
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

-- ---------- Finding an order without its link ----------

-- Wrong phone numbers, so nobody can keep guessing until one works
create table private.order_lookups (
  order_number bigint not null,
  failed_at timestamptz not null default now()
);
create index on private.order_lookups (order_number, failed_at);

-- Needs the order number and its phone. Answers with the id of the order, or
-- with "locked" after ten wrong numbers in an hour, or with nothing.
create function public.find_order(p_order_number bigint, p_phone text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where order_number = p_order_number;
  if not found then
    return null;
  end if;

  delete from private.order_lookups where failed_at < now() - interval '1 hour';
  if (
    select count(*) from private.order_lookups
    where order_number = p_order_number
  ) >= 10 then
    return 'locked';
  end if;

  -- The last 9 digits are the same with 05, +970 and +972
  if length(regexp_replace(p_phone, '\D', '', 'g')) >= 9
    and right(regexp_replace(p_phone, '\D', '', 'g'), 9)
      = right(regexp_replace(v_order.phone, '\D', '', 'g'), 9)
  then
    return v_order.id::text;
  end if;

  insert into private.order_lookups (order_number) values (p_order_number);
  return null;
end;
$$;

revoke all on function private.save_status_time() from public;
revoke all on function public.find_order(bigint, text) from public;
grant execute on function public.find_order(bigint, text) to anon, authenticated;

commit;
