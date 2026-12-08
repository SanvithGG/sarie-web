-- Admin allowlist table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

revoke all on public.admin_users from public, anon;
grant select on public.admin_users to authenticated;
alter table public.admin_users enable row level security;

create policy "Admins can read own admin row"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Sarees master table
create table if not exists public.sarees (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  fabric text not null,
  description text not null default '',
  weave_notes text not null default '',
  price_inr integer not null check (price_inr > 0),
  is_featured boolean not null default false,
  is_sold_out boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sarees_fabric_idx on public.sarees (fabric);
create index if not exists sarees_price_inr_idx on public.sarees (price_inr);
create index if not exists sarees_featured_created_idx on public.sarees (is_featured, created_at desc);

create trigger sarees_set_updated_at
  before update on public.sarees
  for each row
  execute function public.set_updated_at();

grant select on public.sarees to anon, authenticated;
grant insert, update, delete on public.sarees to authenticated;
alter table public.sarees enable row level security;

create policy "Public can view sarees"
  on public.sarees
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert sarees"
  on public.sarees
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can update sarees"
  on public.sarees
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can delete sarees"
  on public.sarees
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

-- Saree colour variants table
create table if not exists public.saree_variants (
  id uuid primary key default gen_random_uuid(),
  saree_id uuid not null references public.sarees(id) on delete cascade,
  colour_name text not null,
  colour_hex text not null check (colour_hex ~ '^#[0-9A-Fa-f]{6}$'),
  image_url text not null,
  image_path text,
  is_sold_out boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saree_variants_saree_id_idx on public.saree_variants (saree_id, display_order);
create index if not exists saree_variants_colour_name_idx on public.saree_variants (colour_name);

create trigger saree_variants_set_updated_at
  before update on public.saree_variants
  for each row
  execute function public.set_updated_at();

grant select on public.saree_variants to anon, authenticated;
grant insert, update, delete on public.saree_variants to authenticated;
alter table public.saree_variants enable row level security;

create policy "Public can view saree variants"
  on public.saree_variants
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert saree variants"
  on public.saree_variants
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can update saree variants"
  on public.saree_variants
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can delete saree variants"
  on public.saree_variants
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

-- Storage bucket for WebP saree photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('saree-photos', 'saree-photos', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view saree photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'saree-photos');

create policy "Admins can upload saree photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'saree-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can update saree photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'saree-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'saree-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

create policy "Admins can delete saree photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'saree-photos'
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );
