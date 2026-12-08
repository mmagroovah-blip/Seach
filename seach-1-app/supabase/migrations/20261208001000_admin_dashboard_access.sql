create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date,
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.prayer_requests
  add column if not exists is_read boolean not null default false;

grant select on table public.announcements to anon, authenticated;
grant insert, delete on table public.announcements to authenticated;
revoke insert, delete on table public.announcements from anon, public;

drop policy if exists "Anyone can read announcements"
  on public.announcements;
create policy "Anyone can read announcements"
  on public.announcements
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Giving admins can create announcements"
  on public.announcements;
create policy "Giving admins can create announcements"
  on public.announcements
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.giving_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Giving admins can delete announcements"
  on public.announcements;
create policy "Giving admins can delete announcements"
  on public.announcements
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.giving_admins
      where user_id = (select auth.uid())
    )
  );

grant select on table public.prayer_requests to authenticated;
grant update (is_read) on table public.prayer_requests to authenticated;

drop policy if exists "Giving admins can read prayer requests"
  on public.prayer_requests;
create policy "Giving admins can read prayer requests"
  on public.prayer_requests
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.giving_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Giving admins can mark prayer requests"
  on public.prayer_requests;
create policy "Giving admins can mark prayer requests"
  on public.prayer_requests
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
