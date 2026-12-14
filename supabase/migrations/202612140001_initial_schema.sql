-- ReputePro Kenya initial database schema
-- Run once in Supabase SQL Editor. Row Level Security is enabled on customer tables.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  industry text,
  website text,
  phone text,
  email text,
  country text not null default 'Kenya',
  county text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  source text not null default 'manual' check (source in ('google','facebook','manual','other')),
  external_id text,
  customer_name text,
  rating smallint not null check (rating between 1 and 5),
  review_text text,
  review_date timestamptz not null default now(),
  reply_status text not null default 'needs_reply' check (reply_status in ('needs_reply','draft','replied')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, source, external_id)
);

create table if not exists public.review_replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete restrict,
  reply_text text not null,
  status text not null default 'draft' check (status in ('draft','published','failed')),
  provider_reply_id text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists reviews_business_date_idx on public.reviews (business_id, review_date desc);
create index if not exists reviews_business_status_idx on public.reviews (business_id, reply_status);
create index if not exists business_members_user_idx on public.business_members (user_id);

create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members bm
    where bm.business_id = target_business_id and bm.user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.reviews enable row level security;
alter table public.review_replies enable row level security;

-- Drop named policies first so this migration can safely be re-run.
drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can create their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Members can read their businesses" on public.businesses;
drop policy if exists "Authenticated users can create businesses" on public.businesses;
drop policy if exists "Business admins can update businesses" on public.businesses;
drop policy if exists "Members can view business membership" on public.business_members;
drop policy if exists "Business members can view reviews" on public.reviews;
drop policy if exists "Business admins can manage reviews" on public.reviews;
drop policy if exists "Business members can view replies" on public.review_replies;
drop policy if exists "Business members can create replies" on public.review_replies;
drop policy if exists "Reply authors and admins can update replies" on public.review_replies;

create policy "Users can read their own profile"
on public.profiles for select to authenticated
using (id = auth.uid());

create policy "Users can create their own profile"
on public.profiles for insert to authenticated
with check (id = auth.uid());

create policy "Users can update their own profile"
on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

create policy "Members can read their businesses"
on public.businesses for select to authenticated
using (public.is_business_member(id));

create policy "Authenticated users can create businesses"
on public.businesses for insert to authenticated
with check (created_by = auth.uid());

create policy "Business admins can update businesses"
on public.businesses for update to authenticated
using (exists (
  select 1 from public.business_members bm
  where bm.business_id = businesses.id and bm.user_id = auth.uid() and bm.role in ('owner','admin')
))
with check (exists (
  select 1 from public.business_members bm
  where bm.business_id = businesses.id and bm.user_id = auth.uid() and bm.role in ('owner','admin')
));

create policy "Members can view business membership"
on public.business_members for select to authenticated
using (public.is_business_member(business_id) or user_id = auth.uid());

create policy "Business members can view reviews"
on public.reviews for select to authenticated
using (public.is_business_member(business_id));

create policy "Business admins can manage reviews"
on public.reviews for all to authenticated
using (exists (
  select 1 from public.business_members bm
  where bm.business_id = reviews.business_id and bm.user_id = auth.uid() and bm.role in ('owner','admin')
))
with check (exists (
  select 1 from public.business_members bm
  where bm.business_id = reviews.business_id and bm.user_id = auth.uid() and bm.role in ('owner','admin')
));

create policy "Business members can view replies"
on public.review_replies for select to authenticated
using (public.is_business_member(business_id));

create policy "Business members can create replies"
on public.review_replies for insert to authenticated
with check (
  public.is_business_member(business_id)
  and author_id = auth.uid()
  and exists (
    select 1 from public.reviews r
    where r.id = review_id and r.business_id = business_id
  )
);

create policy "Reply authors and admins can update replies"
on public.review_replies for update to authenticated
using (
  author_id = auth.uid() or exists (
    select 1 from public.business_members bm
    where bm.business_id = review_replies.business_id and bm.user_id = auth.uid() and bm.role in ('owner','admin')
  )
)
with check (
  public.is_business_member(business_id)
  and exists (
    select 1 from public.reviews r
    where r.id = review_id and r.business_id = business_id
  )
);

-- Automatically make the creator an owner of a newly created business.
create or replace function public.add_business_creator_as_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.business_members (business_id, user_id, role)
  values (new.id, new.created_by, 'owner')
  on conflict (business_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_business_created on public.businesses;
create trigger on_business_created
after insert on public.businesses
for each row execute function public.add_business_creator_as_owner();

-- New signups receive a profile row automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
