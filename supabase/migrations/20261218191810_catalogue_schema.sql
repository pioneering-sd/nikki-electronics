-- Extends the phase 1 schema to a full catalogue: brands, a category tree,
-- several categories per product, integer money, import tracking and enquiries.

create type public.product_source as enum ('x7_import', 'manual', 'seed_dummy');
create type public.product_image_kind as enum ('gallery', 'description');
create type public.product_availability as enum ('in_stock', 'partial', 'out_of_stock');

-- Brands -------------------------------------------------------------------
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo_path text,
  created_at timestamptz not null default now()
);

insert into public.brands (slug, name) values ('x-7seven', 'X-7SEVEN'), ('diode', 'Diode');

-- Categories ---------------------------------------------------------------
alter table public.categories
  add column image_path text,
  add column seo_title text,
  add column seo_description text;

-- Products -----------------------------------------------------------------
alter table public.products rename column name to title;
alter table public.products rename column description to short_description;
alter table public.products rename column sort_order to sort_weight;

alter table public.products add column brand_id uuid references public.brands (id) on delete restrict;
insert into public.brands (slug, name)
select distinct lower(regexp_replace(p.brand, '[^A-Za-z0-9]+', '-', 'g')), p.brand from public.products p
on conflict (slug) do nothing;
update public.products p set brand_id = b.id
from public.brands b where b.slug = lower(regexp_replace(p.brand, '[^A-Za-z0-9]+', '-', 'g'));

alter table public.products
  alter column brand_id set not null,
  add column source_title text,
  add column description_md text not null default '',
  -- Kept in step with the variants by refresh_product_rollups().
  add column base_price_usd_minor integer not null default 0 check (base_price_usd_minor >= 0),
  add column max_price_usd_minor integer not null default 0 check (max_price_usd_minor >= 0),
  add column compare_at_usd_minor integer check (compare_at_usd_minor >= 0),
  add column availability public.product_availability not null default 'out_of_stock',
  add column is_featured boolean not null default false,
  add column seo_title text,
  add column seo_description text,
  add column source public.product_source not null default 'manual',
  add column source_url text,
  add column source_product_id text,
  add column source_handle text,
  add column source_synced_at timestamptz,
  -- Set by a trigger when someone edits in Supabase Studio. The importer skips these products.
  add column manually_edited boolean not null default false,
  add constraint products_source_key unique (source, source_product_id);

create table public.product_categories (
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  is_primary boolean not null default false,
  primary key (product_id, category_id)
);
create unique index product_categories_one_primary on public.product_categories (product_id) where is_primary;
create index product_categories_category_idx on public.product_categories (category_id, product_id);

insert into public.product_categories (product_id, category_id, is_primary)
select id, category_id, true from public.products;

-- Options ------------------------------------------------------------------
create table public.product_options (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  option_values text[] not null default '{}',
  control text not null default 'chips' check (control in ('chips', 'select', 'swatch')),
  swatches jsonb not null default '{}',
  position integer not null default 0,
  unique (product_id, name)
);

insert into public.product_options (product_id, name, control, option_values, position)
select p.id, o.value ->> 'name', coalesce(o.value ->> 'control', 'chips'),
  array(select jsonb_array_elements_text(o.value -> 'values')), o.ordinality - 1
from public.products p, jsonb_array_elements(p.options) with ordinality as o;

drop index public.products_category_idx;
drop index public.products_brand_idx;
alter table public.products
  drop column category_id,
  drop column brand,
  drop column options,
  drop column sku;

-- Variants -----------------------------------------------------------------
alter table public.product_variants rename column in_stock to available;
alter table public.product_variants rename column sort_order to position;
alter table public.product_variants add column price_usd_minor integer;
update public.product_variants set price_usd_minor = round(price_usd * 100);
alter table public.product_variants
  alter column price_usd_minor set not null,
  add constraint product_variants_price_check check (price_usd_minor >= 0),
  drop column price_usd,
  -- X7 leaves most SKUs empty and repeats some across products.
  alter column sku drop not null,
  drop constraint product_variants_sku_key,
  add column compare_at_usd_minor integer check (compare_at_usd_minor >= 0),
  add column lead_time_note text check (char_length(lead_time_note) <= 200),
  add column weight_grams integer check (weight_grams > 0),
  add column source_variant_id text unique;
create index product_variants_sku_idx on public.product_variants (sku) where sku is not null;

-- Fixed local prices -------------------------------------------------------
alter table public.product_variant_prices rename to product_country_prices;
alter table public.product_country_prices add column amount_minor bigint;
-- Smallest unit of each currency: 0 decimals for JPY and similar, 3 for KWD and similar.
update public.product_country_prices set amount_minor = round(amount * power(10, case
  when currency_code in ('BIF','CLP','DJF','GNF','ISK','JPY','KMF','KRW','PYG','RWF','UGX','VND','VUV','XAF','XOF','XPF') then 0
  when currency_code in ('BHD','IQD','JOD','KWD','LYD','OMR','TND') then 3
  else 2 end));
alter table public.product_country_prices
  alter column amount_minor set not null,
  add constraint product_country_prices_amount_check check (amount_minor >= 0),
  drop column amount;

-- Images -------------------------------------------------------------------
alter table public.product_images rename column path to storage_path;
alter table public.product_images rename column sort_order to position;
alter table public.product_images
  add column variant_id uuid references public.product_variants (id) on delete set null,
  add column kind public.product_image_kind not null default 'gallery',
  add column is_published boolean not null default true,
  add column source_url text,
  add column content_hash text,
  add constraint product_images_path_key unique (product_id, storage_path);
create index product_images_variant_idx on public.product_images (variant_id) where variant_id is not null;

-- Specs and box contents ---------------------------------------------------
alter table public.product_specs rename column sort_order to position;
alter table public.product_specs add column spec_group text not null default 'General';

create table public.product_box_contents (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  item text not null,
  position integer not null default 0
);
create index product_box_contents_product_idx on public.product_box_contents (product_id, position);
insert into public.product_box_contents (product_id, item, position)
select p.id, i.item, i.ordinality - 1 from public.products p, unnest(p.in_the_box) with ordinality as i (item, ordinality);
alter table public.products drop column in_the_box;

-- Reference data. The site still reads the static file in lib/currency.
create table public.currencies (
  code char(3) primary key check (code = upper(code)),
  name text not null,
  symbol text not null,
  decimals smallint not null check (decimals between 0 and 4),
  rate_per_usd numeric(20, 8) not null check (rate_per_usd > 0),
  updated_at timestamptz not null default now()
);
create table public.countries (
  iso2 char(2) primary key check (iso2 = upper(iso2)),
  name text not null,
  currency_code char(3) not null references public.currencies (code)
);
create index countries_currency_idx on public.countries (currency_code);

-- Enquiries ----------------------------------------------------------------
create table public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320 and email like '%_@_%'),
  vehicle text not null default '' check (char_length(vehicle) <= 200),
  country_code char(2) not null check (country_code = upper(country_code)),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'answered', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.dealer_enquiries
  add constraint dealer_enquiries_email_check_at check (email like '%_@_%'),
  add constraint dealer_enquiries_interests_length check (char_length(array_to_string(interests, '')) <= 1000);

-- Indexes ------------------------------------------------------------------
create index products_brand_idx on public.products (brand_id) where is_published;
create index products_price_idx on public.products (base_price_usd_minor) where is_published;
create index products_listing_idx on public.products (sort_weight desc, created_at desc) where is_published;

-- Row level security -------------------------------------------------------
alter table public.brands enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_options enable row level security;
alter table public.product_box_contents enable row level security;
alter table public.currencies enable row level security;
alter table public.countries enable row level security;
alter table public.contact_enquiries enable row level security;

create policy "Brands are public" on public.brands for select to anon, authenticated using (true);
create policy "Currencies are public" on public.currencies for select to anon, authenticated using (true);
create policy "Countries are public" on public.countries for select to anon, authenticated using (true);

create policy "Categories of published products are public" on public.product_categories
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

create policy "Options of published products are public" on public.product_options
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

create policy "Box contents of published products are public" on public.product_box_contents
for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published));

drop policy "Images of published products are public" on public.product_images;
create policy "Published images of published products are public" on public.product_images
for select to anon, authenticated
using (is_published and exists (select 1 from public.products p where p.id = product_id and p.is_published));

create policy "Anyone can send a contact enquiry" on public.contact_enquiries
for insert to anon, authenticated with check (status = 'new');

-- Grants. Visitors read the catalogue and add enquiries, nothing else.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.brands, public.categories, public.products, public.product_categories, public.product_options,
  public.product_variants, public.product_country_prices, public.product_images, public.product_specs,
  public.product_box_contents, public.currencies, public.countries to anon, authenticated;
grant insert on public.dealer_enquiries, public.contact_enquiries to anon, authenticated;
grant all on all tables in schema public to service_role;

-- Category tree ------------------------------------------------------------
insert into public.categories (slug, name, singular_name, description, sort_order) values
  ('led-headlights', 'LED Headlights', 'LED headlight', 'LED headlight bulbs by socket, from drop-in halogen size to high output.', 10),
  ('fog-lights', 'Fog Lights', 'Fog light', 'LED fog light bulbs in warm and amber tones for rain, dust and fog.', 20),
  ('led-auto-bulbs', 'LED Auto Bulbs', 'LED auto bulb', 'Signal, reverse, plate and cabin bulbs by base type.', 30),
  ('projector-lenses', 'Projector Lenses', 'Projector lens', 'Bi-LED projector units and mini projector bulbs.', 40),
  ('offroad-lights', 'Offroad Lights', 'Offroad light', 'Pods, driving lights and sealed beam replacements for trucks and 4x4s.', 50),
  ('wiper-blades', 'Wiper Blades', 'Wiper blade', 'Silicone wiper blades from 14 to 28 inch, with six adapter types.', 60),
  ('floor-mats', 'Floor Mats', 'Floor mat', 'Molded, coil and carpet mats cut to the make and model of the car.', 70),
  ('accessories', 'Accessories', 'Accessory', 'Decoders, harnesses, dust caps, interior bulbs and wiper adapters.', 80)
on conflict (slug) do update set name = excluded.name, singular_name = excluded.singular_name,
  description = excluded.description, sort_order = excluded.sort_order;

insert into public.categories (parent_id, slug, name, description, sort_order)
select parent.id, child.slug, child.name, child.description, child.sort_order
from (values
  ('led-headlights', 'top-level', 'Top Level', 'The highest output headlight bulbs in the range.', 1),
  ('led-headlights', 'middle-level', 'Middle Level', 'Headlight bulbs between entry price and full output.', 2),
  ('led-headlights', 'entry-level', 'Entry Level', 'Headlight bulbs at the lowest prices in the range.', 3),
  ('led-headlights', 'oem-odm', 'OEM/ODM', 'Headlight bulbs also supplied for private label.', 4),
  ('led-headlights', 'plug-and-play', '1:1 Plug and Play', 'Bulbs the same size as the halogen they replace.', 5),
  ('led-auto-bulbs', 't25-t20', 'T25/T20', 'Turn signal, brake and daytime running bulbs.', 1),
  ('led-auto-bulbs', 't15', 'T15', 'Reverse and backup light bulbs.', 2),
  ('led-auto-bulbs', 't10', 'T10', 'Plate, map, dome and dashboard bulbs.', 3),
  ('led-auto-bulbs', 'festoon', 'Festoon', 'Tube bulbs from 31 to 41 mm for cabin and trunk lights.', 4),
  ('projector-lenses', 'projector-lens', 'Projector Lens', 'Bi-LED projector units for headlight retrofits.', 1),
  ('projector-lenses', 'mini-projector-lens', 'Mini Projector Lens', 'Bulbs with a small projector lens built in.', 2),
  ('offroad-lights', '3-inch-pods', '3" Pods', '3 inch work lights.', 1),
  ('offroad-lights', '4-inch-pods', '4" Pods', '4 inch work, fog and driving lights.', 2),
  ('offroad-lights', '4-5-inch-pods', '4.5" Pods', '4.5 inch driving lights.', 3),
  ('offroad-lights', '5-inch-pods', '5" Pods', '5 inch work and driving lights.', 4),
  ('offroad-lights', '7-inch-pods', '7" Pods', '7 inch work and driving lights.', 5),
  ('offroad-lights', '9-inch-pods', '9" Pods', '9 inch work and driving lights.', 6),
  ('offroad-lights', 'square-truck-headlights', 'Square Truck Headlights', '4x6 and 5x7 inch sealed beam replacements.', 7),
  ('offroad-lights', 'round-truck-headlights', 'Round Truck Headlights', '5.75 and 7 inch round sealed beam replacements.', 8)
) as child (parent_slug, slug, name, description, sort_order)
join public.categories parent on parent.slug = child.parent_slug
on conflict (slug) do nothing;
