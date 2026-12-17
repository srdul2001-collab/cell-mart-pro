-- Cell Mart Pro: initial commerce schema
-- Review this file before applying it to any live Supabase project.
-- This is a fresh-project schema; it is not a migration for an existing database.

create extension if not exists pgcrypto;

create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum (
  'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
);
create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  preferred_language text not null default 'en'
    check (preferred_language in ('en', 'si', 'ta')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_si text,
  name_ta text,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  brand text,
  description_en text,
  description_si text,
  description_ta text,
  price_lkr numeric(12,2) not null check (price_lkr >= 0),
  compare_at_price_lkr numeric(12,2)
    check (compare_at_price_lkr is null or compare_at_price_lkr >= 0),
  is_active boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0
);

create table public.inventory (
  product_id uuid primary key references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  district text not null,
  postal_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles(id),
  address_id uuid references public.addresses(id) on delete set null,
  status public.order_status not null default 'pending',
  subtotal_lkr numeric(12,2) not null check (subtotal_lkr >= 0),
  delivery_fee_lkr numeric(12,2) not null default 0 check (delivery_fee_lkr >= 0),
  total_lkr numeric(12,2) not null check (total_lkr >= 0),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_lkr numeric(12,2) not null check (unit_price_lkr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_lkr numeric(12,2) not null check (line_total_lkr >= 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null check (provider in ('payhere', 'onepay', 'cash_on_delivery')),
  provider_reference text,
  status public.payment_status not null default 'pending',
  amount_lkr numeric(12,2) not null check (amount_lkr >= 0),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_percent numeric(5,2) check (discount_percent between 0 and 100),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default false
);

-- Keep privileged authorization helpers in a non-exposed schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

-- Create a customer profile automatically after signup.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure private.handle_new_user();

-- Admin status helper used by row-level security policies.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- Prevent a signed-in customer from promoting their own profile.
create or replace function private.prevent_customer_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not private.is_admin() then
    raise exception 'Only an admin can change profile roles';
  end if;
  return new;
end;
$$;

create trigger protect_profile_role
  before update of role on public.profiles
  for each row execute procedure private.prevent_customer_role_change();

-- Trigger functions are not client-callable RPCs.
revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.prevent_customer_role_change() from public, anon, authenticated;

-- Policies need to call is_admin(), but callers only receive a boolean.
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inventory enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.promotions enable row level security;

-- Public catalogue reads; catalogue writes are admin-only.
create policy "Active categories are public"
on public.categories for select using (true);
create policy "Admins manage categories"
on public.categories for all using (private.is_admin()) with check (private.is_admin());

create policy "Active products are public"
on public.products for select using (is_active = true or private.is_admin());
create policy "Admins manage products"
on public.products for all using (private.is_admin()) with check (private.is_admin());

create policy "Product images are public"
on public.product_images for select using (
  exists (
    select 1 from public.products p
    where p.id = product_id and p.is_active = true
  )
  or private.is_admin()
);
create policy "Admins manage product images"
on public.product_images for all using (private.is_admin()) with check (private.is_admin());

-- Inventory quantities are private operational data.
create policy "Admins manage inventory"
on public.inventory for all using (private.is_admin()) with check (private.is_admin());

create policy "Users view own profile"
on public.profiles for select
using (id = (select auth.uid()) or private.is_admin());
create policy "Users update own profile"
on public.profiles for update
using (id = (select auth.uid()))
with check (id = (select auth.uid()));
create policy "Admins manage profiles"
on public.profiles for all
using (private.is_admin()) with check (private.is_admin());

create policy "Users manage own addresses"
on public.addresses for all
using (user_id = (select auth.uid()) or private.is_admin())
with check (user_id = (select auth.uid()) or private.is_admin());

create policy "Users view own orders"
on public.orders for select
using (user_id = (select auth.uid()) or private.is_admin());
create policy "Admins update orders"
on public.orders for update
using (private.is_admin()) with check (private.is_admin());

create policy "Users view own order items"
on public.order_items for select
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  )
  or private.is_admin()
);

create policy "Users view own payments"
on public.payments for select
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  )
  or private.is_admin()
);
create policy "Admins manage payments"
on public.payments for all
using (private.is_admin()) with check (private.is_admin());

create policy "Active promotions are public"
on public.promotions for select
using (is_active = true or private.is_admin());
create policy "Admins manage promotions"
on public.promotions for all
using (private.is_admin()) with check (private.is_admin());

create index products_category_id_idx on public.products(category_id);
create index products_active_featured_idx on public.products(is_active, is_featured);
create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index order_items_order_id_idx on public.order_items(order_id);
create index addresses_user_id_idx on public.addresses(user_id);

-- Secure checkout: prices and totals come from the database, never the browser.
-- Standard islandwide delivery is currently configured as LKR 450 per order.
create or replace function public.create_order(
  p_address_id uuid,
  p_items jsonb,
  p_customer_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(12,2);
  v_delivery_fee constant numeric(12,2) := 450.00;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_address_id is null or not exists (
    select 1
    from public.addresses a
    where a.id = p_address_id and a.user_id = v_user_id
  ) then
    raise exception 'A valid delivery address is required';
  end if;

  if p_items is null then
    raise exception 'Cart must contain between 1 and 50 line items';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Cart must contain between 1 and 50 line items';
  end if;

  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'Cart must contain between 1 and 50 line items';
  end if;

  -- Validate JSON before casting UUIDs or quantities into SQL types.
  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(item)
    where jsonb_typeof(entry.item) is distinct from 'object'
       or jsonb_typeof(entry.item -> 'product_id') is distinct from 'string'
       or (entry.item ->> 'product_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}

  -- Lock all matching inventory rows in stable order to prevent overselling.
  perform i.product_id
  from public.inventory i
  join (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested on requested.product_id = i.product_id
  order by i.product_id
  for update of i;

  if exists (
    with requested as (
      select item.product_id, sum(item.quantity)::integer as quantity
      from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    )
    select 1
    from requested r
    left join public.products p on p.id = r.product_id
    left join public.inventory i on i.product_id = r.product_id
    where p.id is null
       or p.is_active is not true
       or i.product_id is null
       or i.quantity < r.quantity
       or r.quantity > 1000
  ) then
    raise exception 'One or more products are unavailable or out of stock';
  end if;

  select coalesce(sum(p.price_lkr * requested.quantity), 0)::numeric(12,2)
  into v_subtotal
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  v_order_number := 'CMP-' ||
    to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, address_id, subtotal_lkr,
    delivery_fee_lkr, total_lkr, customer_note
  )
  values (
    v_order_number, v_user_id, p_address_id, v_subtotal,
    v_delivery_fee, v_subtotal + v_delivery_fee,
    nullif(left(trim(coalesce(p_customer_note, '')), 500), '')
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, product_name, unit_price_lkr, quantity, line_total_lkr
  )
  select
    v_order_id, p.id, p.name, p.price_lkr, requested.quantity,
    (p.price_lkr * requested.quantity)::numeric(12,2)
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  update public.inventory i
  set quantity = i.quantity - requested.quantity,
      updated_at = now()
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  where i.product_id = requested.product_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_lkr', v_subtotal,
    'delivery_fee_lkr', v_delivery_fee,
    'total_lkr', v_subtotal + v_delivery_fee
  );
end;
$$;

-- Authenticated users may place orders only through this validated RPC.
revoke execute on function public.create_order(uuid, jsonb, text) from public, anon;
grant execute on function public.create_order(uuid, jsonb, text) to authenticated;

       or case
            when jsonb_typeof(entry.item -> 'quantity') = 'number'
             and (entry.item ->> 'quantity') ~ '^[1-9][0-9]*

  -- Lock all matching inventory rows in stable order to prevent overselling.
  perform i.product_id
  from public.inventory i
  join (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested on requested.product_id = i.product_id
  order by i.product_id
  for update of i;

  if exists (
    with requested as (
      select item.product_id, sum(item.quantity)::integer as quantity
      from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    )
    select 1
    from requested r
    left join public.products p on p.id = r.product_id
    left join public.inventory i on i.product_id = r.product_id
    where p.id is null
       or p.is_active is not true
       or i.product_id is null
       or i.quantity < r.quantity
       or r.quantity > 1000
  ) then
    raise exception 'One or more products are unavailable or out of stock';
  end if;

  select coalesce(sum(p.price_lkr * requested.quantity), 0)::numeric(12,2)
  into v_subtotal
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  v_order_number := 'CMP-' ||
    to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, address_id, subtotal_lkr,
    delivery_fee_lkr, total_lkr, customer_note
  )
  values (
    v_order_number, v_user_id, p_address_id, v_subtotal,
    v_delivery_fee, v_subtotal + v_delivery_fee,
    nullif(left(trim(coalesce(p_customer_note, '')), 500), '')
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, product_name, unit_price_lkr, quantity, line_total_lkr
  )
  select
    v_order_id, p.id, p.name, p.price_lkr, requested.quantity,
    (p.price_lkr * requested.quantity)::numeric(12,2)
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  update public.inventory i
  set quantity = i.quantity - requested.quantity,
      updated_at = now()
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  where i.product_id = requested.product_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_lkr', v_subtotal,
    'delivery_fee_lkr', v_delivery_fee,
    'total_lkr', v_subtotal + v_delivery_fee
  );
end;
$$;

-- Authenticated users may place orders only through this validated RPC.
revoke execute on function public.create_order(uuid, jsonb, text) from public, anon;
grant execute on function public.create_order(uuid, jsonb, text) to authenticated;

            then (entry.item ->> 'quantity')::numeric > 1000
            else true
          end
  ) then
    raise exception 'Each cart item must have a valid product UUID and a quantity from 1 to 1000';
  end if;

  -- Lock all matching inventory rows in stable order to prevent overselling.
  perform i.product_id
  from public.inventory i
  join (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested on requested.product_id = i.product_id
  order by i.product_id
  for update of i;

  if exists (
    with requested as (
      select item.product_id, sum(item.quantity)::integer as quantity
      from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    )
    select 1
    from requested r
    left join public.products p on p.id = r.product_id
    left join public.inventory i on i.product_id = r.product_id
    where p.id is null
       or p.is_active is not true
       or i.product_id is null
       or i.quantity < r.quantity
       or r.quantity > 1000
  ) then
    raise exception 'One or more products are unavailable or out of stock';
  end if;

  select coalesce(sum(p.price_lkr * requested.quantity), 0)::numeric(12,2)
  into v_subtotal
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  v_order_number := 'CMP-' ||
    to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, address_id, subtotal_lkr,
    delivery_fee_lkr, total_lkr, customer_note
  )
  values (
    v_order_number, v_user_id, p_address_id, v_subtotal,
    v_delivery_fee, v_subtotal + v_delivery_fee,
    nullif(left(trim(coalesce(p_customer_note, '')), 500), '')
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, product_name, unit_price_lkr, quantity, line_total_lkr
  )
  select
    v_order_id, p.id, p.name, p.price_lkr, requested.quantity,
    (p.price_lkr * requested.quantity)::numeric(12,2)
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products p on p.id = requested.product_id;

  update public.inventory i
  set quantity = i.quantity - requested.quantity,
      updated_at = now()
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  where i.product_id = requested.product_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_lkr', v_subtotal,
    'delivery_fee_lkr', v_delivery_fee,
    'total_lkr', v_subtotal + v_delivery_fee
  );
end;
$$;

-- Authenticated users may place orders only through this validated RPC.
revoke execute on function public.create_order(uuid, jsonb, text) from public, anon;
grant execute on function public.create_order(uuid, jsonb, text) to authenticated;
