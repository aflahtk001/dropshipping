-- Run this whole file in Supabase Dashboard > SQL Editor. It is safe to re-run.
--
-- Nobody has a password. People log in with a code sent to their email.
-- An admin can edit every product and manages the sellers. A seller can add products, and edit or
-- delete only their own. A seller can have several emails, and all of them open the same products.
-- Everyone, logged in or not, can view products.
--
-- To make someone an admin, run this on its own with their email in small letters:
--   insert into public.admin_emails (email) values ('you@example.com') on conflict do nothing;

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

-- The account that added the product, for reference only. What decides who can edit it is seller_id, below.
alter table public.products
  add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete set null;
create index if not exists products_user_id_idx on public.products (user_id);

-- 2. Admins and sellers -------------------------------------------------------
-- Runs only once: it creates the tables and moves the existing accounts into them.
-- A second run must not do this, or a seller you removed would come back.
do $$
begin
  if to_regclass('public.sellers') is not null then return; end if;

  create table public.admin_emails (
    email text primary key check (email = lower(btrim(email)))
  );
  create table public.sellers (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) <= 100),
    business text not null default '' check (char_length(business) <= 100),
    product_type text not null default '' check (char_length(product_type) <= 200),
    note text not null default '' check (char_length(note) <= 1000),
    created_at timestamptz not null default now()
  );
  -- Every email that can log in as a seller.
  create table public.seller_logins (
    email text primary key check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
    seller_id uuid not null references public.sellers (id) on delete cascade,
    created_at timestamptz not null default now()
  );
  create index seller_logins_seller_id_idx on public.seller_logins (seller_id);
  -- Applications waiting for an admin.
  create table public.seller_requests (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 1 and 100),
    business text not null check (char_length(business) between 1 and 100),
    product_type text not null check (char_length(product_type) between 1 and 200),
    note text not null default '' check (char_length(note) <= 1000),
    email text not null unique check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
    created_at timestamptz not null default now()
  );
  -- If a seller is removed, their products stay in the shop and only admins can edit them.
  alter table public.products add column seller_id uuid references public.sellers (id) on delete set null;
  create index products_seller_id_idx on public.products (seller_id);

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

  -- The admins stay admins. If none was ever set, the oldest account becomes one.
  if to_regclass('public.admins') is not null then
    insert into public.admin_emails (email)
    select distinct lower(u.email) from public.admins a join auth.users u on u.id = a.user_id where u.email is not null;
    drop table public.admins;
  end if;
  insert into public.admin_emails (email)
  select lower(email) from auth.users
  where email is not null and not exists (select 1 from public.admin_emails)
  order by created_at
  limit 1;

  -- Every other account becomes a seller with the products it added. Admins can fill in the details later.
  insert into public.sellers (id, name)
  select id, left(email, 100) from auth.users
  where email is not null and lower(email) not in (select email from public.admin_emails);
  insert into public.seller_logins (email, seller_id)
  select lower(u.email), s.id from public.sellers s join auth.users u on u.id = s.id;
  update public.products set seller_id = user_id where user_id in (select id from public.sellers);
end $$;

-- Who is asking ---------------------------------------------------------------
-- These run as their owner, because the lists they read are private.

-- The confirmed email of the signed-in account. Nothing for a login that used a password.
create or replace function public.my_email() returns text
  language sql stable security definer set search_path = ''
  as $$
    select lower(u.email) from auth.users u
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
      and not coalesce((select auth.jwt()) -> 'amr' @> '[{"method": "password"}]'::jsonb, false)
  $$;
revoke execute on function public.my_email() from public, anon, authenticated;

create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.admin_emails where email = public.my_email()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.my_seller_id() returns uuid
  language sql stable security definer set search_path = ''
  as $$ select seller_id from public.seller_logins where email = public.my_email() $$;
revoke execute on function public.my_seller_id() from public, anon;
grant execute on function public.my_seller_id() to authenticated;

-- What the app shows after logging in.
create or replace function public.my_access() returns jsonb
  language sql stable security definer set search_path = ''
  as $$ select jsonb_build_object('admin', public.is_admin(), 'seller_id', public.my_seller_id()) $$;
revoke execute on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

-- Filled in by the database when a seller adds a product. Empty for an admin's own products.
alter table public.products alter column seller_id set default public.my_seller_id();

-- Accounts --------------------------------------------------------------------
-- Supabase creates an account the first time someone asks for a code. This allows it only for
-- admins and approved sellers, removes every password, and stops an account from changing its email.
create or replace function public.guard_account() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if tg_op = 'INSERT' then
      if not exists (select 1 from public.admin_emails where email = lower(new.email))
        and not exists (select 1 from public.seller_logins where email = lower(new.email)) then
        raise exception 'This email is not approved.';
      end if;
    elsif new.email is distinct from old.email then
      raise exception 'The email of an account cannot be changed.';
    end if;
    new.encrypted_password := '';
    return new;
  end $$;
revoke execute on function public.guard_account() from public, anon, authenticated;
create or replace trigger guard_account before insert or update on auth.users
  for each row execute function public.guard_account();
update auth.users set encrypted_password = '' where encrypted_password <> '';

-- Before logging in -----------------------------------------------------------
-- 'approved', 'pending' or 'none', so the login page can say what to do next.
create or replace function public.login_status(p_email text) returns text
  language sql stable security definer set search_path = ''
  as $$
    select case
      when exists (select 1 from public.admin_emails where email = lower(btrim(p_email)))
        or exists (select 1 from public.seller_logins where email = lower(btrim(p_email))) then 'approved'
      when exists (select 1 from public.seller_requests where email = lower(btrim(p_email))) then 'pending'
      else 'none'
    end
  $$;
revoke execute on function public.login_status(text) from public;
grant execute on function public.login_status(text) to anon, authenticated;

-- Send an application. Never changes one that is already waiting.
create or replace function public.request_seller(p_name text, p_business text, p_product_type text, p_note text, p_email text) returns text
  language plpgsql security definer set search_path = ''
  as $$
  declare status text := public.login_status(p_email);
  begin
    if status <> 'none' then return status; end if;
    if (select count(*) from public.seller_requests where created_at > now() - interval '1 hour') >= 30 then
      raise exception 'Too many applications right now. Please try again in an hour.';
    end if;
    insert into public.seller_requests (name, business, product_type, note, email)
    values (btrim(p_name), btrim(p_business), btrim(p_product_type), btrim(coalesce(p_note, '')), lower(btrim(p_email)))
    on conflict (email) do nothing;
    return 'sent';
  end $$;
revoke execute on function public.request_seller(text, text, text, text, text) from public;
grant execute on function public.request_seller(text, text, text, text, text) to anon, authenticated;

-- For admins ------------------------------------------------------------------
create or replace function public.add_seller_email(p_seller_id uuid, p_email text) returns void
  language plpgsql security definer set search_path = ''
  as $$
  declare v_email text := lower(btrim(p_email));
  begin
    if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
    if exists (select 1 from public.admin_emails where email = v_email) then
      raise exception 'This email belongs to an admin.';
    end if;
    if exists (select 1 from public.seller_logins where email = v_email) then
      raise exception 'This email already belongs to a seller.';
    end if;
    insert into public.seller_logins (email, seller_id) values (v_email, p_seller_id);
    delete from public.seller_requests where email = v_email; -- approved another way
  end $$;

create or replace function public.create_seller(p_name text, p_business text, p_product_type text, p_note text, p_email text) returns uuid
  language plpgsql security definer set search_path = ''
  as $$
  declare new_id uuid;
  begin
    if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
    insert into public.sellers (name, business, product_type, note)
    values (btrim(p_name), btrim(p_business), btrim(p_product_type), btrim(coalesce(p_note, '')))
    returning id into new_id;
    perform public.add_seller_email(new_id, p_email);
    return new_id;
  end $$;

create or replace function public.approve_request(p_id uuid) returns uuid
  language plpgsql security definer set search_path = ''
  as $$
  declare r public.seller_requests;
  begin
    if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
    delete from public.seller_requests where id = p_id returning * into r;
    if r.id is null then raise exception 'This application was already handled.'; end if;
    return public.create_seller(r.name, r.business, r.product_type, r.note, r.email);
  end $$;

revoke execute on function public.add_seller_email(uuid, text) from public, anon;
revoke execute on function public.create_seller(text, text, text, text, text) from public, anon;
revoke execute on function public.approve_request(uuid) from public, anon;
grant execute on function public.add_seller_email(uuid, text) to authenticated;
grant execute on function public.create_seller(text, text, text, text, text) to authenticated;
grant execute on function public.approve_request(uuid) to authenticated;

drop function if exists public.seller_emails();

-- 3. Row Level Security -----------------------------------------------------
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
  with check (seller_id = (select public.my_seller_id()) or (select public.is_admin()));

drop policy if exists "Owners can update products" on public.products;
create policy "Owners can update products"
  on public.products for update
  to authenticated
  using (seller_id = (select public.my_seller_id()) or (select public.is_admin()))
  with check (seller_id = (select public.my_seller_id()) or (select public.is_admin()));

drop policy if exists "Owners can delete products" on public.products;
create policy "Owners can delete products"
  on public.products for delete
  to authenticated
  using (seller_id = (select public.my_seller_id()) or (select public.is_admin()));

-- The admin list has no policies and no grants: only the SQL Editor can read or change it.
alter table public.admin_emails enable row level security;
revoke all on public.admin_emails from anon, authenticated;

-- Sellers and applications: admins only. New rows come from the functions above.
alter table public.sellers enable row level security;
alter table public.seller_logins enable row level security;
alter table public.seller_requests enable row level security;
revoke all on public.sellers, public.seller_logins, public.seller_requests from anon, authenticated;
grant select, update, delete on public.sellers to authenticated;
grant select, delete on public.seller_logins, public.seller_requests to authenticated;

drop policy if exists "Admins manage sellers" on public.sellers;
create policy "Admins manage sellers" on public.sellers
  to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins manage seller logins" on public.seller_logins;
create policy "Admins manage seller logins" on public.seller_logins
  to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins manage applications" on public.seller_requests;
create policy "Admins manage applications" on public.seller_requests
  to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- 4. Storage bucket ---------------------------------------------------------
-- "public = true" is what lets anyone open an image by its URL.
-- The admin panel compresses every photo to WebP before uploading. These limits
-- make the bucket refuse anything else (2 MB is a safety cap; photos aim for 300 KB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- A seller can manage photos uploaded with any of their emails. Storage records the uploader in owner_id.
create or replace function public.can_manage_photo(p_owner_id text) returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select public.is_admin() or exists (
      select 1 from auth.users u join public.seller_logins l on l.email = lower(u.email)
      where u.id::text = p_owner_id and l.seller_id = public.my_seller_id()
    )
  $$;
revoke execute on function public.can_manage_photo(text) from public, anon;
grant execute on function public.can_manage_photo(text) to authenticated;

-- Deleting through the API also needs SELECT on the object.
drop policy if exists "Authenticated can view product images" on storage.objects;
drop policy if exists "Owners can view product images" on storage.objects;
create policy "Owners can view product images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'product-images' and public.can_manage_photo(owner_id));

drop policy if exists "Authenticated can upload product images" on storage.objects;
drop policy if exists "Sellers can upload product images" on storage.objects;
create policy "Sellers can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and ((select public.my_seller_id()) is not null or (select public.is_admin())));

drop policy if exists "Authenticated can delete product images" on storage.objects;
drop policy if exists "Owners can delete product images" on storage.objects;
create policy "Owners can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.can_manage_photo(owner_id));

-- Make the API pick up the changes immediately.
notify pgrst, 'reload schema';
