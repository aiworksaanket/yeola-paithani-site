-- Yeola Paithani House: tables, security rules and photo storage for the catalog and the /admin panel.
-- Paste all of this into Supabase > SQL Editor > New query, then Run. Safe to run again.
--
-- Built for many shops from day one: every row carries a shop_id, and the security rules below
-- let a signed-in person change only the shops they are a member of. Anyone may read what the
-- public site shows (shops, and sarees that are not hidden).

create extension if not exists pgcrypto;

-- Shops --------------------------------------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  whatsapp_number text not null default '',
  phone text not null default '',
  address text not null default '',
  hours text not null default '',
  hours_table jsonb not null default '[]'::jsonb,
  map_url text not null default '',
  google_reviews_url text not null default '',
  instagram_url text not null default '',
  show_prices boolean not null default true,
  hide_from_search boolean not null default true,
  code_prefix text not null default 'YP',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Who may use a shop's panel. Matched on the signed-in email (email link or Google).
create table if not exists public.members (
  shop_id uuid not null references public.shops (id) on delete cascade,
  email text not null,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (shop_id, email)
);

-- Sarees -------------------------------------------------------------------------------------------
create table if not exists public.sarees (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  code text not null,
  name text not null,
  type text not null check (type in ('Pure', 'Semi')),
  colour text not null default '',
  motif text not null default '',
  border text not null default '',
  price integer not null check (price > 0 and price < 10000000),
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  photos text[] not null default '{}',   -- storage paths in the saree-photos bucket, cover first
  video text,
  occasions text[] not null default '{}',
  is_new boolean not null default false,
  silk_mark boolean not null default false,
  description text not null default '',
  fabric text not null default '',
  zari text not null default '',
  length text not null default '',
  blouse_piece text not null default '',
  hidden boolean not null default false,  -- "removed" sarees are hidden first, so a wrong tap can be undone
  sort_order integer not null default 0,  -- lower shows first in "featured" order
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shop_id, code)
);
create index if not exists sarees_shop_idx on public.sarees (shop_id, hidden, sort_order);

-- Keep updated_at current.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists shops_touch on public.shops;
create trigger shops_touch before update on public.shops for each row execute function public.touch_updated_at();
drop trigger if exists sarees_touch on public.sarees;
create trigger sarees_touch before update on public.sarees for each row execute function public.touch_updated_at();

-- Is the signed-in person a member (or the owner) of this shop? ------------------------------------
-- These live in a private schema, so they work inside the rules below but can't be called from outside.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_member(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members m
    where m.shop_id = target
      and lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
create or replace function private.is_owner(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members m
    where m.shop_id = target
      and m.role = 'owner'
      and lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function private.is_member(uuid), private.is_owner(uuid) from public;
grant execute on function private.is_member(uuid), private.is_owner(uuid) to authenticated;

-- Security rules -----------------------------------------------------------------------------------
alter table public.shops enable row level security;
alter table public.members enable row level security;
alter table public.sarees enable row level security;

grant select on public.shops, public.sarees to anon, authenticated;
grant update on public.shops to authenticated;
grant insert, update on public.sarees to authenticated;
grant select on public.members to authenticated;

drop policy if exists "shops: anyone can read" on public.shops;
create policy "shops: anyone can read" on public.shops for select to anon, authenticated using (true);
drop policy if exists "shops: members can update" on public.shops; -- the rule before staff and owners differed
drop policy if exists "shops: owners can update" on public.shops;
create policy "shops: owners can update" on public.shops for update to authenticated
  using (private.is_owner(id)) with check (private.is_owner(id));

drop policy if exists "members: see your own" on public.members;
create policy "members: see your own" on public.members for select to authenticated
  using (lower(email) = lower(coalesce((select auth.jwt()) ->> 'email', '')));

drop policy if exists "sarees: anyone can read shown sarees" on public.sarees;
create policy "sarees: anyone can read shown sarees" on public.sarees for select to anon
  using (not hidden);
drop policy if exists "sarees: members also read hidden ones" on public.sarees;
create policy "sarees: members also read hidden ones" on public.sarees for select to authenticated
  using (not hidden or private.is_member(shop_id));
drop policy if exists "sarees: members can add" on public.sarees;
create policy "sarees: members can add" on public.sarees for insert to authenticated
  with check (private.is_member(shop_id));
drop policy if exists "sarees: members can change" on public.sarees;
create policy "sarees: members can change" on public.sarees for update to authenticated
  using (private.is_member(shop_id)) with check (private.is_member(shop_id));
-- No delete rule: sarees are hidden, never deleted, from the panel.

-- Photo storage ------------------------------------------------------------------------------------
-- Public to read (the site shows the photos); only shop members can add or replace them.
-- Files live at <shop id>/<saree code>/<random name>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('saree-photos', 'saree-photos', true, 5242880, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/webp', 'image/png'];

drop policy if exists "saree photos: members can upload" on storage.objects;
create policy "saree photos: members can upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'saree-photos' and private.is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists "saree photos: members can replace" on storage.objects;
create policy "saree photos: members can replace" on storage.objects for update to authenticated
  using (bucket_id = 'saree-photos' and private.is_member(((storage.foldername(name))[1])::uuid));
-- Supabase can only remove a file the person is also allowed to see in the list; without this rule,
-- removing a photo does nothing and gives no error. (The photos themselves are public by link.)
drop policy if exists "saree photos: members can list" on storage.objects;
create policy "saree photos: members can list" on storage.objects for select to authenticated
  using (bucket_id = 'saree-photos' and private.is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists "saree photos: members can remove" on storage.objects;
create policy "saree photos: members can remove" on storage.objects for delete to authenticated
  using (bucket_id = 'saree-photos' and private.is_member(((storage.foldername(name))[1])::uuid));

-- The first version of this file kept this function where anyone could call it.
drop function if exists public.is_member(uuid);
