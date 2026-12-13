-- AliLab MVP database schema. Run once in Supabase SQL Editor.
-- Public code metadata is readable; uploads require authentication.
-- Paid file delivery is intentionally not enabled in this MVP.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-zA-Z0-9_]{3,24}$')
);

create table if not exists public.code_items (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 90),
  slug text not null unique,
  description text not null check (char_length(description) between 10 and 1200),
  language text not null,
  category text not null default 'Other',
  file_kind text not null check (file_kind in ('single', 'zip')),
  file_name text not null,
  storage_path text not null,
  is_paid boolean not null default false,
  price_cents integer,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  downloads bigint not null default 0 check (downloads >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint paid_price_check check (
    (is_paid = false and (price_cents is null or price_cents = 0))
    or (is_paid = true and price_cents > 0)
  )
);
create index if not exists code_items_public_listing_idx on public.code_items (status, is_paid, created_at desc);
create index if not exists code_items_creator_idx on public.code_items (created_by, created_at desc);
create index if not exists code_items_language_idx on public.code_items (language);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists code_items_set_updated_at on public.code_items;
create trigger code_items_set_updated_at before update on public.code_items
for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.code_items enable row level security;

drop policy if exists "Public profiles are readable" on public.profiles;
create policy "Public profiles are readable" on public.profiles for select using (true);
drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Published code listings are readable" on public.code_items;
create policy "Published code listings are readable" on public.code_items for select using (status = 'published');
drop policy if exists "Creators can read their own code" on public.code_items;
create policy "Creators can read their own code" on public.code_items for select to authenticated using (auth.uid() = created_by);
drop policy if exists "Signed-in users can create code listings" on public.code_items;
create policy "Signed-in users can create code listings" on public.code_items for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "Creators can update their own code" on public.code_items;
create policy "Creators can update their own code" on public.code_items for update to authenticated using (auth.uid() = created_by) with check (auth.uid() = created_by);
drop policy if exists "Creators can delete their own code" on public.code_items;
create policy "Creators can delete their own code" on public.code_items for delete to authenticated using (auth.uid() = created_by);

-- Public bucket is only for free downloads. Paid files must use private storage
-- and a server-verified payment flow in a later release.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('alilab-free-code', 'alilab-free-code', true, 10485760,
  array['text/plain','text/x-python','text/x-c','text/x-c++','text/javascript','text/html','text/css','application/zip','application/x-zip-compressed','application/octet-stream'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can download free code files" on storage.objects;
create policy "Anyone can download free code files" on storage.objects for select using (bucket_id = 'alilab-free-code');
drop policy if exists "Signed-in users can upload into their own folder" on storage.objects;
create policy "Signed-in users can upload into their own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'alilab-free-code' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users can update files in their own folder" on storage.objects;
create policy "Users can update files in their own folder" on storage.objects for update to authenticated
using (bucket_id = 'alilab-free-code' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'alilab-free-code' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users can delete files in their own folder" on storage.objects;
create policy "Users can delete files in their own folder" on storage.objects for delete to authenticated
using (bucket_id = 'alilab-free-code' and (storage.foldername(name))[1] = auth.uid()::text);
