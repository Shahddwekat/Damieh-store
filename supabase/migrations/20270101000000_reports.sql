-- The monthly sales report, and erasing the details of old customers.
begin;

alter table public.store_settings
  add column erase_months int not null default 6
  check (erase_months between 1 and 120);

-- When the customer's details were erased. The order itself always stays.
alter table public.orders add column erased_at timestamptz;

-- When an order got its status. Orders from before the tracking update
-- don't have the time, so they count from the day they were made.
create function public.get_status_time(p_order public.orders)
returns timestamptz
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (p_order.status_times ->> p_order.status)::timestamptz,
    p_order.created_at
  );
$$;

-- p_month is the first day of the month. Customers pay when the order arrives,
-- so a sale belongs to the month it arrived in, and to that month only.
create function public.get_sales_report(p_month date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with month as (
    select
      p_month::timestamp at time zone 'Asia/Hebron' as starts,
      (p_month + interval '1 month')::timestamp at time zone 'Asia/Hebron' as ends
  ),
  sold as (
    select orders.*, public.get_status_time(orders) as sold_at
    from public.orders as orders, month
    where orders.status = 'delivered'
      and public.get_status_time(orders) >= month.starts
      and public.get_status_time(orders) < month.ends
  ),
  -- Orders made in this month that are not a sale: on the way, or cancelled
  other as (
    select orders.*
    from public.orders as orders, month
    where orders.status <> 'delivered'
      and orders.created_at >= month.starts
      and orders.created_at < month.ends
  )
  select jsonb_build_object(
    'firstMonth', (
      select to_char(min(created_at) at time zone 'Asia/Hebron', 'YYYY-MM')
      from public.orders
    ),
    'orders', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'id', sold.id,
          'number', sold.order_number,
          'day', to_char(sold.sold_at at time zone 'Asia/Hebron', 'YYYY-MM-DD'),
          'customer', sold.customer_name,
          'region', sold.region_name,
          'subtotal', sold.subtotal,
          'discount', sold.discount,
          'deliveryFee', sold.delivery_fee,
          'total', sold.total,
          'items', (
            select coalesce(jsonb_agg(
              jsonb_build_object(
                'name', item.product_name,
                'color', item.color_name,
                'size', item.size,
                'price', item.unit_price,
                'quantity', item.quantity
              )
              order by item.id
            ), '[]')
            from public.order_items as item
            where item.order_id = sold.id
          )
        )
        order by sold.sold_at, sold.order_number
      ), '[]')
      from sold
    ),
    'others', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'id', other.id,
          'number', other.order_number,
          'day', to_char(other.created_at at time zone 'Asia/Hebron', 'YYYY-MM-DD'),
          'customer', other.customer_name,
          'status', other.status,
          'total', other.total
        )
        order by other.order_number
      ), '[]')
      from other
    )
  );
$$;

-- ---------- Erasing old customers ----------

-- Finished orders only: someone may still call about the others
create function public.get_erasable_orders()
returns setof public.orders
language sql
stable
security invoker
set search_path = ''
as $$
  select orders.*
  from public.orders as orders, public.store_settings as settings
  where settings.id = 1
    and orders.erased_at is null
    and orders.status in ('delivered', 'cancelled')
    and public.get_status_time(orders)
      < now() - make_interval(months => settings.erase_months);
$$;

-- How many there are, and the months whose report still has their names
create function public.get_old_customers()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'count', count(*),
    'months', coalesce(
      jsonb_agg(distinct to_char(
        public.get_status_time(old) at time zone 'Asia/Hebron', 'YYYY-MM'
      )) filter (where old.status = 'delivered'),
      '[]'
    )
  )
  from public.get_erasable_orders() as old;
$$;

-- Erases who bought, and keeps what was bought. There is no way back.
create function public.erase_old_customers()
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count int;
begin
  update public.orders
  set
    customer_name = '',
    phone = '',
    alternative_phone = null,
    city = '',
    address = '',
    landmark = null,
    notes = null,
    erased_at = now()
  where id in (select id from public.get_erasable_orders());

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.get_status_time(public.orders) from public, anon;
revoke all on function public.get_sales_report(date) from public, anon;
revoke all on function public.get_erasable_orders() from public, anon;
revoke all on function public.get_old_customers() from public, anon;
revoke all on function public.erase_old_customers() from public, anon;
grant execute on function public.get_status_time(public.orders) to authenticated;
grant execute on function public.get_sales_report(date) to authenticated;
grant execute on function public.get_erasable_orders() to authenticated;
grant execute on function public.get_old_customers() to authenticated;
grant execute on function public.erase_old_customers() to authenticated;

commit;
