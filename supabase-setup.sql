-- Run this entire file in Supabase Dashboard > SQL Editor.
-- Public visitors can submit registrations and read the limited public roster.
-- Only user IDs listed in public.admins can read private details or manage players.

create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 70),
  age integer not null check (age between 5 and 99),
  jersey_number integer not null unique check (jersey_number between 1 and 99),
  position text not null check (position in ('Goalkeeper','Defender','Midfielder','Forward')),
  shirt_size text not null check (shirt_size in ('S','M','L','XL','XXL')),
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_apex_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.players enable row level security;
alter table public.admins enable row level security;

-- Public can submit registrations but cannot read the private players table.
drop policy if exists "Anyone can register" on public.players;
create policy "Anyone can register" on public.players
  for insert to anon, authenticated with check (true);

-- Only approved admins can view, edit or delete private player details.
drop policy if exists "Admins can view registrations" on public.players;
create policy "Admins can view registrations" on public.players
  for select to authenticated using (public.is_apex_admin());
drop policy if exists "Admins can update registrations" on public.players;
create policy "Admins can update registrations" on public.players
  for update to authenticated using (public.is_apex_admin()) with check (public.is_apex_admin());
drop policy if exists "Admins can delete registrations" on public.players;
create policy "Admins can delete registrations" on public.players
  for delete to authenticated using (public.is_apex_admin());

-- Do not expose the admins table to website visitors.
revoke all on public.admins from anon, authenticated;
revoke all on public.players from anon, authenticated;
grant insert on public.players to anon, authenticated;
grant select, update, delete on public.players to authenticated;

-- This view intentionally publishes only name, shirt number and position.
-- PostgreSQL views run with the view owner's permissions by default.
create or replace view public.public_roster as
  select id, full_name, jersey_number, position
  from public.players;

grant select on public.public_roster to anon, authenticated;
