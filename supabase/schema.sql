-- Stockroom database setup for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run once on a fresh project.

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.businesses (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  created_at  timestamptz not null default now()
);

-- People the owner shares a business with, by email (works before they sign up)
create table if not exists public.business_members (
  business_id uuid not null references public.businesses on delete cascade,
  email       text not null check (email = lower(email)),
  role        text not null default 'staff' check (role in ('staff','manager')),
  added_at    timestamptz not null default now(),
  primary key (business_id, email)
);

create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  sku         text,
  category    text,
  unit        text not null default 'pcs',
  qty         numeric not null default 0,
  min_qty     numeric not null default 0,
  cost        numeric not null default 0,
  price       numeric not null default 0,
  location    text,
  note        text,
  updated_at  timestamptz not null default now()
);

-- Every stock change. Written only through adjust_stock(), never edited.
create table if not exists public.movements (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  item_id     uuid references public.items on delete set null,
  item_name   text not null,
  delta       numeric not null,
  reason      text,
  unit_price  numeric,
  by_email    text,
  created_at  timestamptz not null default now()
);

create index if not exists items_business_idx on public.items (business_id);
create index if not exists movements_business_idx on public.movements (business_id, created_at desc);
create index if not exists members_email_idx on public.business_members (email);

-- ---------- Access helpers ----------
create or replace function public.is_owner(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from businesses where id = b and owner_id = auth.uid());
$$;

create or replace function public.can_access(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_owner(b) or exists (
    select 1 from business_members
    where business_id = b and email = lower(auth.jwt() ->> 'email'));
$$;

-- ---------- Row level security ----------
alter table public.businesses       enable row level security;
alter table public.business_members enable row level security;
alter table public.items            enable row level security;
alter table public.movements        enable row level security;

create policy "biz read"   on public.businesses for select to authenticated using (public.can_access(id));
create policy "biz create" on public.businesses for insert to authenticated with check (owner_id = auth.uid());
create policy "biz rename" on public.businesses for update to authenticated using (public.is_owner(id)) with check (owner_id = auth.uid());
create policy "biz delete" on public.businesses for delete to authenticated using (public.is_owner(id));

create policy "members read"   on public.business_members for select to authenticated using (public.can_access(business_id));
create policy "members add"    on public.business_members for insert to authenticated with check (public.is_owner(business_id));
create policy "members change" on public.business_members for update to authenticated using (public.is_owner(business_id));
create policy "members remove" on public.business_members for delete to authenticated using (public.is_owner(business_id));

create policy "items read"   on public.items for select to authenticated using (public.can_access(business_id));
create policy "items add"    on public.items for insert to authenticated with check (public.can_access(business_id));
create policy "items edit"   on public.items for update to authenticated using (public.can_access(business_id)) with check (public.can_access(business_id));
create policy "items delete" on public.items for delete to authenticated using (public.is_owner(business_id));

create policy "moves read" on public.movements for select to authenticated using (public.can_access(business_id));

-- ---------- Stock changes (atomic, safe when two phones tap at once) ----------
create or replace function public.adjust_stock(p_item uuid, p_delta numeric, p_reason text default null, p_price numeric default null)
returns numeric
language plpgsql security definer set search_path = public as $$
declare it items;
begin
  select * into it from items where id = p_item for update;
  if not found or not public.can_access(it.business_id) then
    raise exception 'Not allowed';
  end if;
  update items set qty = qty + p_delta, updated_at = now() where id = p_item returning * into it;
  insert into movements (business_id, item_id, item_name, delta, reason, unit_price, by_email)
  values (it.business_id, it.id, it.name, p_delta, p_reason, p_price, auth.jwt() ->> 'email');
  return it.qty;
end $$;

-- Quantity changes must go through adjust_stock so the history stays complete
create or replace function public.keep_qty() returns trigger
language plpgsql as $$
begin
  -- inside adjust_stock() current_user is the function owner, so only direct edits are blocked
  if current_user = 'authenticated' and new.qty is distinct from old.qty then
    new.qty := old.qty;
  end if;
  return new;
end $$;
drop trigger if exists keep_qty on public.items;
create trigger keep_qty before update on public.items for each row execute function public.keep_qty();

revoke execute on function public.adjust_stock(uuid, numeric, text, numeric) from public, anon;
grant  execute on function public.adjust_stock(uuid, numeric, text, numeric) to authenticated;

-- ---------- Live updates between phones ----------
alter publication supabase_realtime add table public.items, public.movements, public.businesses;
