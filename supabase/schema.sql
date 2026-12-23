-- Run this whole file in Supabase Dashboard > SQL Editor. It is safe to re-run.
--
-- The main admin can edit and delete every product. Every other signed-in user is a seller:
-- they can add products, and edit or delete only their own.
-- Everyone, logged in or not, can view products.
-- Create the accounts yourself in Authentication > Users > Add user, and
-- turn OFF "Allow new users to sign up" in Authentication > Sign In / Providers,
-- otherwise a stranger could register and add products to your shop.

-- 1. Products table ---------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  main_highlight text not null,
  price numeric not null,
  category text not null
    check (category in ('dress', 'toys', 'gift_items', 'nesting', 'ornaments')),
  color_theme text not null,
  whatsapp_number text not null,
  images text[] default '{}',
  details jsonb not null default '{}'::jsonb,
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- The account that added the product. Filled in by the database, never by the app.
-- If an account is deleted, its products stay in the shop without an owner.
alter table public.products
  add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete set null;
create index if not exists products_user_id_idx on public.products (user_id);

-- Products from before accounts had owners: give each to whoever uploaded its photos.
update public.products p
set user_id = (
  select u.id
  from unnest(p.images) as image (url)
  join storage.objects o on o.bucket_id = 'product-images' and o.name = split_part(image.url, '/product-images/', 2)
  join auth.users u on u.id::text = o.owner_id
  limit 1
)
where p.user_id is null;

-- Any still without an owner go to the only account, if there is just one.
update public.products
set user_id = (select id from auth.users)
where user_id is null and (select count(*) from auth.users) = 1;

-- To give a product to an account by hand:
--   update public.products set user_id = (select id from auth.users where email = 'seller@example.com')
--   where id = 'the id at the end of the product link';

-- Main admin ----------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
-- No policies and no grants: the app can't read or change this list, only the SQL Editor can.
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- The first time this runs, the oldest account becomes the admin.
insert into public.admins (user_id)
select id from auth.users
where not exists (select 1 from public.admins)
order by created_at
limit 1;

-- To make another account an admin as well:
--   insert into public.admins (user_id) select id from auth.users where email = 'admin@example.com';
-- To see who is an admin:
--   select u.email from public.admins a join auth.users u on u.id = a.user_id;

-- Tells the signed-in user whether they are an admin. Runs as its owner because the list itself is private.
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- The email of every account that has products. Only the admin gets rows; anyone else gets none.
create or replace function public.seller_emails() returns table (user_id uuid, email text)
  language sql stable security definer set search_path = ''
  as $$
    select u.id, u.email::text from auth.users u
    where (select public.is_admin()) and exists (select 1 from public.products p where p.user_id = u.id)
  $$;
revoke execute on function public.seller_emails() from public, anon;
grant execute on function public.seller_emails() to authenticated;

-- 2. Row Level Security -----------------------------------------------------
alter table public.products enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);

-- The old rules let every account change every product. They must go, because
-- Postgres allows an action as soon as any one policy allows it.
drop policy if exists "Authenticated can insert products" on public.products;
drop policy if exists "Authenticated can update products" on public.products;
drop policy if exists "Authenticated can delete products" on public.products;

drop policy if exists "Owners can insert products" on public.products;
create policy "Owners can insert products"
  on public.products for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Owners can update products" on public.products;
create policy "Owners can update products"
  on public.products for update
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Owners can delete products" on public.products;
create policy "Owners can delete products"
  on public.products for delete
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- 3. Storage bucket ---------------------------------------------------------
-- "public = true" is what lets anyone open an image by its URL.
-- The admin panel compresses every photo to WebP before uploading. These limits
-- make the bucket refuse anything else (2 MB is a safety cap; photos aim for 300 KB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Deleting through the API also needs SELECT on the object. Storage records the uploader in owner_id.
drop policy if exists "Authenticated can view product images" on storage.objects;
drop policy if exists "Owners can view product images" on storage.objects;
create policy "Owners can view product images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'product-images' and (owner_id = (select auth.uid()::text) or (select public.is_admin())));

drop policy if exists "Authenticated can upload product images" on storage.objects;
create policy "Authenticated can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated can delete product images" on storage.objects;
drop policy if exists "Owners can delete product images" on storage.objects;
create policy "Owners can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (owner_id = (select auth.uid()::text) or (select public.is_admin())));

-- Make the API pick up the new table immediately.
notify pgrst, 'reload schema';
