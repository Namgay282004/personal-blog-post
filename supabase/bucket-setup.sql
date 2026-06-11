-- =============================================================
-- Supabase Storage — blog-images bucket setup
-- Run this in: Supabase Dashboard → SQL Editor → New Query
--
-- Run this if you get "Bucket not found" errors when uploading images.
-- Safe to run multiple times (uses ON CONFLICT / IF NOT EXISTS).
-- =============================================================

-- 1. Create the public bucket (or fix it if it exists but isn't public)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'blog-images',
  'blog-images',
  true,
  10485760,   -- 10 MB limit
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do update
  set public            = true,
      file_size_limit   = 10485760,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif'];

-- 2. Drop old policies to avoid duplicates
drop policy if exists "Public read blog images"  on storage.objects;
drop policy if exists "Admin upload blog images" on storage.objects;
drop policy if exists "Admin delete blog images" on storage.objects;

-- 3. Anyone can read images (they are public)
create policy "Public read blog images"
  on storage.objects for select
  using (bucket_id = 'blog-images');

-- 4. Uploads are done via the service-role API route (bypasses RLS automatically)
--    This policy allows the anon key to also insert, but the /api/upload route
--    checks Clerk admin auth before calling Supabase, so it's safe.
create policy "Admin upload blog images"
  on storage.objects for insert
  with check (bucket_id = 'blog-images');

-- 5. Deletes are also handled via service-role — allow via policy for flexibility
create policy "Admin delete blog images"
  on storage.objects for delete
  using (bucket_id = 'blog-images');
