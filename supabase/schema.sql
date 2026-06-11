-- =============================================================
-- Personal Blog — Full Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
--
-- SAFE TO RE-RUN: drops everything first, then recreates cleanly.
-- =============================================================

-- ─────────────────────────────────────────────
-- 1. DROP existing objects (tables → types)
-- ─────────────────────────────────────────────
-- NOTE: DROP TABLE … CASCADE automatically removes all policies, indexes,
-- triggers, and foreign keys on each table — no need to drop them explicitly.
-- Storage policies live on storage.objects (always exists), so we drop those
-- directly before recreating them below.

-- Storage policies (storage.objects always exists — safe to drop by name)
drop policy if exists "Public read blog images"  on storage.objects;
drop policy if exists "Admin upload blog images" on storage.objects;
drop policy if exists "Admin delete blog images" on storage.objects;

-- Tables — CASCADE drops all dependent policies, indexes, triggers, FK refs
drop table if exists likes     cascade;
drop table if exists comments  cascade;
drop table if exists posts     cascade;
drop table if exists profiles  cascade;

-- Enums
drop type if exists post_status cascade;
drop type if exists user_role   cascade;

-- ─────────────────────────────────────────────
-- 2. Extensions
-- ─────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- 3. Enums
-- ─────────────────────────────────────────────
create type user_role   as enum ('admin', 'user');
create type post_status as enum ('draft', 'published');

-- ─────────────────────────────────────────────
-- 4. PROFILES  (synced from Clerk via webhook)
-- ─────────────────────────────────────────────
create table profiles (
  id          uuid        primary key default uuid_generate_v4(),
  clerk_id    text        not null unique,
  username    text,
  email       text        not null,
  role        user_role   not null default 'user',
  avatar_url  text,
  created_at  timestamptz not null default now()
);

create index profiles_clerk_id_idx on profiles(clerk_id);
create index profiles_email_idx    on profiles(email);

-- ─────────────────────────────────────────────
-- 5. POSTS
-- ─────────────────────────────────────────────
create table posts (
  id               uuid        primary key default uuid_generate_v4(),
  title            text        not null,
  slug             text        not null unique,
  content          text        not null,
  excerpt          text,
  cover_image_url  text,
  author_id        text        not null,   -- Clerk user ID
  status           post_status not null default 'draft',
  tags             text[]      not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index posts_slug_idx      on posts(slug);
create index posts_status_idx    on posts(status, created_at desc);
create index posts_author_id_idx on posts(author_id);

-- ─────────────────────────────────────────────
-- 6. COMMENTS
-- ─────────────────────────────────────────────
create table comments (
  id                uuid        primary key default uuid_generate_v4(),
  post_id           uuid        not null references posts(id) on delete cascade,
  user_id           text        not null,   -- Clerk user ID
  user_name         text        not null,
  user_avatar       text,
  content           text        not null,
  parent_comment_id uuid        references comments(id) on delete cascade,
  created_at        timestamptz not null default now()
);

create index comments_post_id_idx on comments(post_id);
create index comments_user_id_idx on comments(user_id);

-- Enable Realtime for live comment updates
alter publication supabase_realtime add table comments;

-- ─────────────────────────────────────────────
-- 7. LIKES
-- ─────────────────────────────────────────────
create table likes (
  id         uuid        primary key default uuid_generate_v4(),
  post_id    uuid        not null references posts(id) on delete cascade,
  user_id    text        not null,   -- Clerk user ID
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create index likes_post_id_idx on likes(post_id);

-- ─────────────────────────────────────────────
-- 8. ROW LEVEL SECURITY
-- ─────────────────────────────────────────────
alter table profiles enable row level security;
alter table posts    enable row level security;
alter table comments enable row level security;
alter table likes    enable row level security;

-- Profiles: anyone can read (avatar/name shown on comments)
create policy "Public read profiles"
  on profiles for select using (true);

-- Posts: public reads only published rows; all writes via service-role API routes
create policy "Public read published posts"
  on posts for select using (status = 'published');

-- Comments: public read; writes via service-role API routes
create policy "Public read comments"
  on comments for select using (true);

-- Likes: public read
create policy "Public read likes"
  on likes for select using (true);

-- ─────────────────────────────────────────────
-- 9. STORAGE — blog-images bucket
-- ─────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = true;

create policy "Public read blog images"
  on storage.objects for select
  using (bucket_id = 'blog-images');

create policy "Admin upload blog images"
  on storage.objects for insert
  with check (bucket_id = 'blog-images');

create policy "Admin delete blog images"
  on storage.objects for delete
  using (bucket_id = 'blog-images');

-- ─────────────────────────────────────────────
-- 10. TRIGGER — auto-update posts.updated_at
-- ─────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_updated_at
  before update on posts
  for each row execute function update_updated_at();
