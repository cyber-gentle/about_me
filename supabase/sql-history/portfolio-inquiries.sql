-- Isolated inbox for the protected contact endpoint; existing messages and policies are unchanged.
create table public.portfolio_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 150),
  email text not null check (length(btrim(email)) between 3 and 254),
  message text not null check (length(btrim(message)) between 1 and 5000)
);
alter table public.portfolio_inquiries enable row level security;
revoke all on public.portfolio_inquiries from public, anon, authenticated;
grant select, delete on public.portfolio_inquiries to authenticated;
grant insert on public.portfolio_inquiries to service_role;
create policy "Admins read portfolio inquiries" on public.portfolio_inquiries for select to authenticated using (public.is_admin());
create policy "Admins delete portfolio inquiries" on public.portfolio_inquiries for delete to authenticated using (public.is_admin());
