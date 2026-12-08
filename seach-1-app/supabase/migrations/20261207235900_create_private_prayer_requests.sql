create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text check (name is null or char_length(name) <= 120),
  request text not null check (char_length(btrim(request)) between 1 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.prayer_requests enable row level security;

revoke all on table public.prayer_requests from public, anon, authenticated;
grant insert on table public.prayer_requests to anon;

drop policy if exists "Allow anonymous prayer request submissions"
  on public.prayer_requests;

create policy "Allow anonymous prayer request submissions"
  on public.prayer_requests
  for insert
  to anon
  with check (
    char_length(btrim(request)) between 1 and 5000
    and (name is null or char_length(name) <= 120)
  );
