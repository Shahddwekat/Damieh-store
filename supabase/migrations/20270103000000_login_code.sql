-- The dashboard login can ask for a code by email, after the password.
-- It starts turned off. To turn it on, when the emails work:
--   update private.login_rules set needs_code = true where id = 1;
-- If the emails ever stop, the same line with "false" opens the login again.
begin;

create table private.login_rules (
  id int primary key default 1 check (id = 1),
  needs_code boolean not null default false
);
insert into private.login_rules default values;

-- Who typed the right password, and still has to type the code
create table private.admin_passwords (
  user_id uuid primary key references public.admins (user_id) on delete cascade,
  checked_at timestamptz not null default now()
);

-- Logins that passed both steps
create table private.admin_sessions (
  session_id uuid primary key,
  user_id uuid not null references public.admins (user_id) on delete cascade,
  started_at timestamptz not null default now()
);

-- How this login was made: "password", or "otp" for a code by email
create function private.logged_in_with(p_methods text[])
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]')) as entry
    where entry ->> 'method' = any (p_methods)
  );
$$;

-- Every rule in the database asks this function, so knowing the password
-- alone opens nothing, not even without the website. A login lasts 30 days.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  ) and (
    not (select needs_code from private.login_rules where id = 1)
    or exists (
      select 1 from private.admin_sessions
      where session_id = ((select auth.jwt()) ->> 'session_id')::uuid
        and user_id = (select auth.uid())
        and started_at > now() - interval '30 days'
    )
  );
$$;

-- The dashboard opens only for someone who sees her row here
drop policy "Admins see their own row" on public.admins;
create policy "Admins see their own row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_admin()));

-- After the password. Answers "ok", "code" when a code is needed too, or
-- "no" for someone who isn't an admin.
create function public.start_admin_login()
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = auth.uid())
    or not private.logged_in_with(array['password'])
  then
    return 'no';
  end if;

  if not (select needs_code from private.login_rules where id = 1) then
    return 'ok';
  end if;

  insert into private.admin_passwords (user_id) values (auth.uid())
  on conflict (user_id) do update set checked_at = now();
  return 'code';
end;
$$;

-- After the code. The password must have been right in the last 15 minutes,
-- so reaching the email alone opens nothing either.
create function public.finish_admin_login()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.logged_in_with(array['otp', 'magiclink']) then
    return false;
  end if;

  delete from private.admin_passwords
  where user_id = auth.uid() and checked_at > now() - interval '15 minutes';
  if not found then
    return false;
  end if;

  delete from private.admin_sessions
  where started_at < now() - interval '30 days';
  insert into private.admin_sessions (session_id, user_id)
  values ((auth.jwt() ->> 'session_id')::uuid, auth.uid());
  return true;
end;
$$;

create function public.end_admin_login()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from private.admin_sessions
  where session_id = (auth.jwt() ->> 'session_id')::uuid
    and user_id = auth.uid();
$$;

revoke all on function private.logged_in_with(text[]) from public;
revoke all on function public.start_admin_login() from public, anon;
revoke all on function public.finish_admin_login() from public, anon;
revoke all on function public.end_admin_login() from public, anon;
grant execute on function public.start_admin_login() to authenticated;
grant execute on function public.finish_admin_login() to authenticated;
grant execute on function public.end_admin_login() to authenticated;

commit;
