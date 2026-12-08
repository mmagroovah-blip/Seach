create table if not exists public.giving_settings (
  id boolean primary key default true check (id),
  bank_name text not null default '',
  account_name text not null default '',
  account_number text not null default '',
  account_type text not null default '',
  branch_code text not null default '',
  reference text not null default '',
  snapscan_qr_url text not null default '',
  zapper_qr_url text not null default '',
  payfast_url text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.giving_settings (id)
values (true)
on conflict (id) do nothing;

create table if not exists public.giving_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.giving_settings enable row level security;
alter table public.giving_admins enable row level security;

revoke all on table public.giving_settings from public, anon, authenticated;
grant select on table public.giving_settings to anon, authenticated;
grant update on table public.giving_settings to authenticated;

revoke all on table public.giving_admins from public, anon, authenticated;
grant select on table public.giving_admins to authenticated;

drop policy if exists "Anyone can read public giving details"
  on public.giving_settings;
create policy "Anyone can read public giving details"
  on public.giving_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Giving admins can update giving details"
  on public.giving_settings;
create policy "Giving admins can update giving details"
  on public.giving_settings
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.giving_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.giving_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can verify their own access"
  on public.giving_admins;
create policy "Admins can verify their own access"
  on public.giving_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.set_giving_settings_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists set_giving_settings_updated_at
  on public.giving_settings;
create trigger set_giving_settings_updated_at
  before update on public.giving_settings
  for each row
  execute function public.set_giving_settings_updated_at();

-- Create an Auth user, then add their user id to this allowlist:
-- insert into public.giving_admins (user_id)
-- select id from auth.users where email = 'admin@example.com'
-- on conflict (user_id) do nothing;
