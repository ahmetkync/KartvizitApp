create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  title text not null default '',
  bio text not null default '',
  email text not null default '',
  phone text not null default '',
  website text not null default '',
  avatar_url text not null default '',
  slug text not null unique,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null,
  label text not null,
  icon_url text not null,
  url text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.handle_profile_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.handle_profile_updated_at();

alter table public.profiles enable row level security;
alter table public.social_links enable row level security;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
on public.profiles
for select
using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = id);

drop policy if exists "Public social links are viewable by everyone" on public.social_links;
create policy "Public social links are viewable by everyone"
on public.social_links
for select
using (true);

drop policy if exists "Users can insert their own social links" on public.social_links;
create policy "Users can insert their own social links"
on public.social_links
for insert
with check (auth.uid() = profile_id);

drop policy if exists "Users can update their own social links" on public.social_links;
create policy "Users can update their own social links"
on public.social_links
for update
using (auth.uid() = profile_id);

drop policy if exists "Users can delete their own social links" on public.social_links;
create policy "Users can delete their own social links"
on public.social_links
for delete
using (auth.uid() = profile_id);
