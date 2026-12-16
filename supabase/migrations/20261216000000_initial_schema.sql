-- Diode catalogue and dealer enquiries.
-- Column names mirror lib/data/types.ts.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete set null,
  slug text not null unique,
  name text not null,
  singular_name text,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  slug text not null unique,
  sku text not null unique,
  name text not null,
  brand text not null,
  key_specs text not null default '',
  description text not null default '',
  warranty text not null default '',
  in_the_box text[] not null default '{}',
  fitment text[] not null default '{}',
  -- [{ "name": "Length", "control": "chips", "values": ["14\""] }]
  options jsonb not null default '[]',
  -- [{ "title": "", "body": "", "image_path": "" }]
  features jsonb not null default '[]',
  is_best_seller boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  -- { "Length": "22\"", "Adapter": "B1" }
  options jsonb not null default '{}',
  price_usd numeric(10, 2) not null check (price_usd >= 0),
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, options)
);

-- Optional fixed local prices. A row here replaces the converted USD price.
-- Maps to Money.fixed in lib/currency/money.ts.
create table public.product_variant_prices (
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  country_code char(2) not null check (country_code = upper(country_code)),
  currency_code char(3) not null check (currency_code = upper(currency_code)),
  amount numeric(14, 3) not null check (amount >= 0),
  primary key (variant_id, country_code)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  -- Path inside the product-images bucket, the same value getImageUrl() takes.
  path text not null,
  alt text not null default '',
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  fit text not null default 'contain' check (fit in ('contain', 'cover')),
  sort_order integer not null default 0
);

create table public.product_specs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  value text not null,
  sort_order integer not null default 0,
  unique (product_id, label)
);

create table public.dealer_enquiries (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(company) between 1 and 200),
  contact_name text not null check (char_length(contact_name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text not null check (char_length(phone) between 5 and 40),
  country_code char(2) not null,
  business_type text not null check (char_length(business_type) <= 100),
  interests text[] not null default '{}' check (cardinality(interests) <= 20),
  message text not null default '' check (char_length(message) <= 5000),
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'declined')),
  created_at timestamptz not null default now()
);

create index categories_parent_idx on public.categories (parent_id);
create index products_category_idx on public.products (category_id) where is_published;
create index products_brand_idx on public.products (brand) where is_published;
create index product_variants_product_idx on public.product_variants (product_id, sort_order);
create index product_variants_options_idx on public.product_variants using gin (options);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create index product_specs_product_idx on public.product_specs (product_id, sort_order);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Row level security. No write policies on the catalogue: only the secret key
-- (server side) can change it until the admin panel adds staff roles.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_variant_prices enable row level security;
alter table public.product_images enable row level security;
alter table public.product_specs enable row level security;
alter table public.dealer_enquiries enable row level security;

create policy "Categories are public" on public.categories
for select to anon, authenticated using (true);

create policy "Published products are public" on public.products
for select to anon, authenticated using (is_published);

create policy "Variants of published products are public" on public.product_variants
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

create policy "Local prices of published products are public" on public.product_variant_prices
for select to anon, authenticated
using (exists (
  select 1 from public.product_variants v
  join public.products p on p.id = v.product_id
  where v.id = variant_id and p.is_published
));

create policy "Images of published products are public" on public.product_images
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

create policy "Specs of published products are public" on public.product_specs
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

-- Anyone can send an enquiry. There is no select policy, so nobody can read
-- them through the public API.
create policy "Anyone can send a dealer enquiry" on public.dealer_enquiries
for insert to anon, authenticated with check (status = 'new');

grant select on public.categories, public.products, public.product_variants,
  public.product_variant_prices, public.product_images, public.product_specs to anon, authenticated;
revoke all on public.dealer_enquiries from anon, authenticated;
grant insert on public.dealer_enquiries to anon, authenticated;

-- Product photos. A public bucket serves files by URL without a select policy.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/webp', 'image/avif', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
