-- Storefront content, vehicle fitment, dealers, guides support and customer forms.
-- Rows with source = 'seed_dummy' are samples. clear_sample_content() removes them all.

-- Countries -----------------------------------------------------------------
alter table public.countries add column ships_to boolean not null default true;

-- Content -------------------------------------------------------------------
create table public.site_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_]*$'),
  value jsonb not null,
  source text not null default 'manual',
  updated_at timestamptz not null default now()
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('home_hero')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 400),
  image_path text,
  cta_label text not null default '',
  cta_url text not null default '' check (cta_url = '' or cta_url ~ '^(/[^/]|/$|https://)'),
  starts_at timestamptz,
  ends_at timestamptz,
  position integer not null default 0,
  is_active boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.site_videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(title) between 1 and 160),
  note text not null default '',
  poster_path text,
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create table public.product_videos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  youtube_id text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  file_path text,
  poster_path text,
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  constraint product_videos_one_source check (num_nonnulls(youtube_id, file_path) = 1)
);
create index product_videos_product_idx on public.product_videos (product_id, position);

create table public.product_documents (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  type text not null check (type in ('manual', 'datasheet', 'certificate')),
  title text not null check (char_length(title) between 1 and 160),
  file_path text not null,
  size_bytes bigint not null check (size_bytes > 0),
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);
create index product_documents_product_idx on public.product_documents (product_id, position);

create table public.catalogues (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  category text not null default '',
  file_path text not null,
  size_bytes bigint not null check (size_bytes > 0),
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  updated_at timestamptz not null default now()
);

create table public.dealers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  type text not null default 'Retailer',
  region text not null check (region in ('Americas', 'Middle East and Africa', 'Europe', 'Asia Pacific')),
  country_code char(2) not null references public.countries (iso2),
  city text not null,
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '' check (whatsapp ~ '^[0-9]*$'),
  email text not null default '',
  website text not null default '' check (website = '' or website ~ '^https?://'),
  lat numeric(9, 6) check (lat between -90 and 90),
  lng numeric(9, 6) check (lng between -180 and 180),
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);
create index dealers_country_idx on public.dealers (country_code);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  "group" text not null,
  question text not null check (char_length(question) between 1 and 300),
  answer_md text not null check (char_length(answer_md) between 1 and 4000),
  position integer not null default 0,
  is_published boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  title text not null default '' check (char_length(title) <= 160),
  body text not null default '' check (char_length(body) <= 4000),
  author_name text not null check (char_length(author_name) between 1 and 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  verified_purchase boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);
create index reviews_product_idx on public.reviews (product_id, created_at desc) where status = 'approved';

-- Vehicles ------------------------------------------------------------------
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null check (char_length(make) between 1 and 80),
  model text not null check (char_length(model) between 1 and 120),
  year_from smallint not null check (year_from between 1950 and 2100),
  year_to smallint not null check (year_to between 1950 and 2100),
  source text not null default 'manual',
  check (year_to >= year_from),
  unique (make, model, year_from, year_to)
);

-- One line per position. `size` uses the same words as products.sizes.
create table public.vehicle_fitments (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  position text not null check (position in ('low_beam', 'high_beam', 'fog', 'wiper_driver', 'wiper_passenger', 'wiper_rear')),
  size text not null check (char_length(size) between 1 and 40),
  adapter text not null default '',
  note text not null default '',
  source text not null default 'manual',
  unique (vehicle_id, position, size, adapter)
);
create index vehicle_fitments_size_idx on public.vehicle_fitments (size, position);

-- Customer forms ------------------------------------------------------------
alter table public.contact_enquiries
  add column type text not null default 'general' check (type in ('general', 'dealer', 'oem_odm', 'packaging', 'bulk_quote')),
  add column cart_lines jsonb check (cart_lines is null or (jsonb_typeof(cart_lines) = 'array' and jsonb_array_length(cart_lines) <= 100 and pg_column_size(cart_lines) <= 40000));
alter table public.dealer_enquiries
  add column type text not null default 'dealer' check (type in ('dealer', 'oem_odm', 'packaging', 'bulk_quote'));

create table public.notify_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 320 and email like '%_@_%'),
  product_slug text not null check (char_length(product_slug) between 1 and 200),
  variant_id text not null check (char_length(variant_id) between 1 and 120),
  variant_label text not null default '' check (char_length(variant_label) <= 200),
  country_code char(2) not null check (country_code = upper(country_code)),
  status text not null default 'waiting' check (status in ('waiting', 'notified')),
  created_at timestamptz not null default now()
);
create unique index notify_requests_once_idx on public.notify_requests (lower(email), variant_id) where status = 'waiting';

create table public.warranty_registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) <= 320 and email like '%_@_%'),
  country_code char(2) not null check (country_code = upper(country_code)),
  product text not null check (char_length(product) between 1 and 200),
  serial_or_order text not null check (char_length(serial_or_order) between 1 and 120),
  purchase_date date not null check (purchase_date > date '2000-01-01'),
  invoice_path text check (char_length(invoice_path) <= 200),
  status text not null default 'new' check (status in ('new', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

-- Genuine product check -----------------------------------------------------
-- Codes are stored in capitals without dashes or spaces.
create table public.authenticity_codes (
  code text primary key check (code ~ '^[A-Z0-9]{8,40}$'),
  product_name text not null default '',
  first_checked_at timestamptz,
  check_count integer not null default 0,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

-- Counts attempts per visitor. The key is a keyed hash, never an IP address.
create table public.rate_limits (
  key text primary key check (char_length(key) <= 120),
  hits integer not null,
  resets_at timestamptz not null
);

-- True while the visitor is under the limit. Also drops expired counters.
create function public.take_rate_limit(limit_key text, max_hits integer, window_seconds integer) returns boolean
language sql volatile set search_path = '' as $$
  with swept as (
    delete from public.rate_limits where resets_at < now() - interval '1 day' and key <> limit_key
  ), hit as (
    insert into public.rate_limits as r (key, hits, resets_at)
    values (limit_key, 1, now() + make_interval(secs => window_seconds))
    on conflict (key) do update set
      hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
      resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
    returning hits
  )
  select hits <= max_hits from hit;
$$;

-- 'valid' the first time, 'checked' after that, otherwise 'not_found'.
create function public.check_authenticity_code(input text) returns text
language plpgsql volatile set search_path = '' as $$
declare count_after integer;
begin
  update public.authenticity_codes
    set check_count = check_count + 1, first_checked_at = coalesce(first_checked_at, now())
    where code = input returning check_count into count_after;
  return case when count_after is null then 'not_found' when count_after = 1 then 'valid' else 'checked' end;
end $$;

-- Reads ---------------------------------------------------------------------
create function public.vehicle_options() returns table (make text, model text, year_from smallint, year_to smallint)
language sql stable set search_path = '' as $$
  select make, model, year_from, year_to from public.vehicles order by make, model, year_from;
$$;

-- What a car needs, one row per position, size and adapter.
create function public.vehicle_fitment(vehicle_make text, vehicle_model text, vehicle_year integer)
returns table ("position" text, size text, adapter text, note text, is_sample boolean)
language sql stable set search_path = '' as $$
  select f.position, f.size, f.adapter, f.note, v.source = 'seed_dummy'
  from public.vehicles v join public.vehicle_fitments f on f.vehicle_id = v.id
  where v.make = vehicle_make and v.model = vehicle_model and vehicle_year between v.year_from and v.year_to
  order by array_position(array['low_beam', 'high_beam', 'fog', 'wiper_driver', 'wiper_passenger', 'wiper_rear'], f.position), f.size;
$$;

-- Cars that take one of these sizes in one of these positions.
create function public.vehicles_for_sizes(wanted_positions text[], wanted_sizes text[], max_rows integer default 6)
returns table (make text, model text, year_from smallint, year_to smallint, is_sample boolean, total bigint)
language sql stable set search_path = '' as $$
  select v.make, v.model, v.year_from, v.year_to, v.source = 'seed_dummy', count(*) over ()
  from public.vehicles v
  where exists (select 1 from public.vehicle_fitments f
    where f.vehicle_id = v.id and f.position = any (wanted_positions) and f.size = any (wanted_sizes))
  order by v.make, v.model, v.year_from limit least(max_rows, 50);
$$;

-- Videos, documents and approved reviews for one product page.
create function public.product_extras(product_slug text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'videos', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'title', v.title, 'youtube_id', v.youtube_id, 'file_path', v.file_path, 'poster_path', v.poster_path) order by v.position, v.created_at), '[]')
      from public.product_videos v where v.product_id = p.id and v.is_published),
    'documents', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'type', d.type, 'title', d.title, 'file_path', d.file_path, 'size_bytes', d.size_bytes) order by d.position, d.title), '[]')
      from public.product_documents d where d.product_id = p.id and d.is_published),
    'ratings', (select coalesce(jsonb_object_agg(r.rating, r.count), '{}')
      from (select rating, count(*) from public.reviews where product_id = p.id and status = 'approved' group by rating) r),
    'reviews', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]')
      from (select id, rating, title, body, author_name, verified_purchase, created_at from public.reviews
        where product_id = p.id and status = 'approved' order by created_at desc limit 50) r)
  ) from public.products p where p.slug = product_extras.product_slug and p.is_published;
$$;

-- Removes every sample row added with this migration's tables. Products are
-- cleared by `npm run catalogue:clear-dummy`.
create function public.clear_sample_content() returns void
language sql volatile set search_path = '' as $$
  delete from public.site_settings where source = 'seed_dummy';
  delete from public.banners where source = 'seed_dummy';
  delete from public.site_videos where source = 'seed_dummy';
  delete from public.product_videos where source = 'seed_dummy';
  delete from public.product_documents where source = 'seed_dummy';
  delete from public.catalogues where source = 'seed_dummy';
  delete from public.dealers where source = 'seed_dummy';
  delete from public.faqs where source = 'seed_dummy';
  delete from public.reviews where source = 'seed_dummy';
  delete from public.vehicle_fitments where source = 'seed_dummy';
  delete from public.vehicles where source = 'seed_dummy';
  delete from public.authenticity_codes where source = 'seed_dummy';
$$;

-- Access --------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.banners enable row level security;
alter table public.site_videos enable row level security;
alter table public.product_videos enable row level security;
alter table public.product_documents enable row level security;
alter table public.catalogues enable row level security;
alter table public.dealers enable row level security;
alter table public.faqs enable row level security;
alter table public.reviews enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_fitments enable row level security;
alter table public.notify_requests enable row level security;
alter table public.warranty_registrations enable row level security;
alter table public.authenticity_codes enable row level security;
alter table public.rate_limits enable row level security;

create policy "Settings are public" on public.site_settings for select to anon, authenticated using (true);
create policy "Active banners are public" on public.banners for select to anon, authenticated
  using (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()));
create policy "Published site videos are public" on public.site_videos for select to anon, authenticated using (is_published);
create policy "Published product videos are public" on public.product_videos for select to anon, authenticated using (is_published);
create policy "Published documents are public" on public.product_documents for select to anon, authenticated using (is_published);
create policy "Published catalogues are public" on public.catalogues for select to anon, authenticated using (is_published);
create policy "Published dealers are public" on public.dealers for select to anon, authenticated using (is_published);
create policy "Published FAQs are public" on public.faqs for select to anon, authenticated using (is_published);
create policy "Approved reviews are public" on public.reviews for select to anon, authenticated using (status = 'approved');
create policy "Vehicles are public" on public.vehicles for select to anon, authenticated using (true);
create policy "Fitments are public" on public.vehicle_fitments for select to anon, authenticated using (true);
create policy "Anyone can ask to be notified" on public.notify_requests for insert to anon, authenticated with check (status = 'waiting');
-- An invoice path can only be set by the server, after it has stored the file.
create policy "Anyone can register a warranty" on public.warranty_registrations for insert to anon, authenticated
  with check (status = 'new' and invoice_path is null);

revoke all on public.site_settings, public.banners, public.site_videos, public.product_videos, public.product_documents,
  public.catalogues, public.dealers, public.faqs, public.reviews, public.vehicles, public.vehicle_fitments,
  public.notify_requests, public.warranty_registrations, public.authenticity_codes, public.rate_limits from anon, authenticated;
grant select on public.site_settings, public.banners, public.site_videos, public.product_videos, public.product_documents,
  public.catalogues, public.dealers, public.faqs, public.reviews, public.vehicles, public.vehicle_fitments to anon, authenticated;
grant insert on public.notify_requests, public.warranty_registrations to anon, authenticated;
grant all on public.site_settings, public.banners, public.site_videos, public.product_videos, public.product_documents,
  public.catalogues, public.dealers, public.faqs, public.reviews, public.vehicles, public.vehicle_fitments,
  public.notify_requests, public.warranty_registrations, public.authenticity_codes, public.rate_limits to service_role;

revoke execute on function public.take_rate_limit(text, integer, integer), public.check_authenticity_code(text), public.clear_sample_content()
  from public, anon, authenticated;
grant execute on function public.take_rate_limit(text, integer, integer), public.check_authenticity_code(text), public.clear_sample_content() to service_role;
grant execute on function public.vehicle_options(), public.vehicle_fitment(text, text, integer),
  public.vehicles_for_sizes(text[], text[], integer), public.product_extras(text) to anon, authenticated, service_role;

-- Files ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('site-assets', 'site-assets', true, 52428800, array['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf', 'video/mp4']),
  ('warranty-invoices', 'warranty-invoices', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;
