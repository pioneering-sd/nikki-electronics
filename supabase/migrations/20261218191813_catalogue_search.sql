-- Search, filters, and the values each product keeps in step with its variants.

create extension if not exists pg_trgm with schema extensions;

-- Brand, category names, SKUs and option values live in other tables, which a
-- generated column cannot read. refresh_product_rollups() copies them here and
-- the generated column indexes them together with the title.
alter table public.products
  add column search_keywords text not null default '',
  add column search_vector tsvector generated always as (
    setweight(to_tsvector('simple', title), 'A') || setweight(to_tsvector('simple', search_keywords), 'B')
  ) stored,
  -- Bulb sockets, blade lengths and lens sizes, for the size filter.
  add column sizes text[] not null default '{}',
  add column sizes_in_stock text[] not null default '{}',
  add column adapters text[] not null default '{}';

create index products_search_idx on public.products using gin (search_vector);
create index products_title_trgm_idx on public.products using gin (title extensions.gin_trgm_ops);
create index products_sizes_idx on public.products using gin (sizes);

create function public.refresh_product_rollups(product_ids uuid[]) returns void
language sql set search_path = '' as $$
  update public.products p set
    base_price_usd_minor = r.low,
    max_price_usd_minor = r.high,
    compare_at_usd_minor = r.compare_at,
    availability = r.availability,
    sizes = r.sizes,
    sizes_in_stock = r.sizes_in_stock,
    adapters = r.adapters,
    search_keywords = r.keywords
  from (
    select ids.id,
      coalesce(v.low, 0) as low,
      coalesce(v.high, 0) as high,
      v.compare_at,
      (case when coalesce(v.in_stock, 0) = 0 then 'out_of_stock' when v.in_stock < v.total then 'partial' else 'in_stock' end)::public.product_availability as availability,
      coalesce(s.sizes, '{}') as sizes,
      coalesce(s.sizes_in_stock, '{}') as sizes_in_stock,
      coalesce(s.adapters, '{}') as adapters,
      concat_ws(' ', b.name, c.names, v.skus, o.option_values, p2.source_handle) as keywords
    from unnest(product_ids) as ids (id)
    join public.products p2 on p2.id = ids.id
    join public.brands b on b.id = p2.brand_id
    left join lateral (
      select min(price_usd_minor) as low, max(price_usd_minor) as high, min(compare_at_usd_minor) as compare_at,
        count(*) as total, count(*) filter (where available) as in_stock, string_agg(distinct sku, ' ') as skus
      from public.product_variants where product_id = ids.id
    ) v on true
    left join lateral (
      select array_agg(distinct e.value) filter (where e.key <> 'Adapter') as sizes,
        array_agg(distinct e.value) filter (where e.key <> 'Adapter' and pv.available) as sizes_in_stock,
        array_agg(distinct e.value) filter (where e.key = 'Adapter') as adapters
      from public.product_variants pv, jsonb_each_text(pv.options) e
      where pv.product_id = ids.id and e.key in ('Bulb size', 'Bulb socket', 'Length', 'Size', 'Lens size', 'Adapter')
    ) s on true
    left join lateral (
      select string_agg(concat_ws(' ', cat.name, parent.name), ' ') as names
      from public.product_categories pc
      join public.categories cat on cat.id = pc.category_id
      left join public.categories parent on parent.id = cat.parent_id
      where pc.product_id = ids.id
    ) c on true
    left join lateral (
      select string_agg(array_to_string(option_values, ' '), ' ') as option_values from public.product_options where product_id = ids.id
    ) o on true
  ) r
  where p.id = r.id;
$$;

create function public.refresh_changed_products() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform public.refresh_product_rollups(array(select distinct product_id from changed));
  return null;
end;
$$;

create trigger product_variants_rollup_insert after insert on public.product_variants
referencing new table as changed for each statement execute function public.refresh_changed_products();
create trigger product_variants_rollup_update after update on public.product_variants
referencing new table as changed for each statement execute function public.refresh_changed_products();
create trigger product_variants_rollup_delete after delete on public.product_variants
referencing old table as changed for each statement execute function public.refresh_changed_products();
create trigger product_categories_rollup_insert after insert on public.product_categories
referencing new table as changed for each statement execute function public.refresh_changed_products();
create trigger product_categories_rollup_delete after delete on public.product_categories
referencing old table as changed for each statement execute function public.refresh_changed_products();
create trigger product_options_rollup_insert after insert on public.product_options
referencing new table as changed for each statement execute function public.refresh_changed_products();
create trigger product_options_rollup_update after update on public.product_options
referencing new table as changed for each statement execute function public.refresh_changed_products();

-- Renaming a brand or category, or changing a product's brand, updates its search words.
create function public.refresh_renamed() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'brands' then
    perform public.refresh_product_rollups(array(select id from public.products where brand_id = new.id));
  elsif tg_table_name = 'categories' then
    perform public.refresh_product_rollups(array(
      select pc.product_id from public.product_categories pc join public.categories c on c.id = pc.category_id
      where new.id in (c.id, c.parent_id)));
  else
    perform public.refresh_product_rollups(array[new.id]);
  end if;
  return null;
end;
$$;

create trigger brands_renamed after update of name on public.brands
for each row when (old.name <> new.name) execute function public.refresh_renamed();
create trigger categories_renamed after update of name, parent_id on public.categories
for each row execute function public.refresh_renamed();
create trigger products_brand_changed after update of brand_id on public.products
for each row when (old.brand_id <> new.brand_id) execute function public.refresh_renamed();

select public.refresh_product_rollups(array(select id from public.products));

-- Filters shared by the listing and its counts. Runs with the caller's rights,
-- so row level security still hides unpublished products.
create function public.match_products(q text, category text) returns setof public.products
language sql stable set search_path = '' as $$
  with query as (
    select nullif(trim(left(coalesce(q, ''), 80)), '') as text
  ), terms as (
    -- "led h7" becomes led:* & h7:*, so part-typed words match.
    select to_tsquery('simple', string_agg(quote_literal(term) || ':*', ' & ')) as ts
    from query, regexp_split_to_table(lower(query.text), '[^[:alnum:].]+') as term
    where term <> ''
  ), candidates as (
    select p.id, query.text is null or p.search_vector @@ terms.ts as exact,
      extensions.word_similarity(query.text, p.title) as likeness
    from public.products p, query, terms
    where p.is_published and (category is null or exists (
      select 1 from public.product_categories pc
      join public.categories c on c.id = pc.category_id
      left join public.categories parent on parent.id = c.parent_id
      where pc.product_id = p.id and category in (c.slug, parent.slug)
    ))
  )
  select p.* from public.products p join candidates c on c.id = p.id
  where c.exact
    -- Nothing matched as typed, so allow for a spelling mistake.
    or (c.likeness >= 0.4 and not exists (select 1 from candidates where exact));
$$;

-- One page of results and the total. `category`, `brand` and `sizes` take slugs
-- or values; null means no filter. Prices are USD cents.
create function public.search_products(
  q text default null,
  category text default null,
  brand text[] default null,
  min_price integer default null,
  max_price integer default null,
  in_stock boolean default false,
  sort text default 'featured',
  page integer default 1,
  page_size integer default 24,
  size text[] default null,
  adapter text[] default null
) returns table (
  id uuid, slug text, title text, key_specs text, short_description text, brand_slug text, brand_name text,
  category_slug text, category_name text, parent_slug text, parent_name text,
  base_price_usd_minor integer, max_price_usd_minor integer, availability public.product_availability,
  sizes text[], sizes_in_stock text[], adapters text[], is_best_seller boolean, created_at timestamptz,
  image_path text, image_alt text, image_width integer, image_height integer, image_fit text,
  total_count bigint
)
language sql stable set search_path = '' as $$
  select p.id, p.slug, p.title, p.key_specs, p.short_description, b.slug, b.name,
    c.slug, coalesce(c.singular_name, c.name), parent.slug, coalesce(parent.singular_name, parent.name),
    p.base_price_usd_minor, p.max_price_usd_minor, p.availability,
    p.sizes, p.sizes_in_stock, p.adapters, p.is_best_seller, p.created_at,
    i.storage_path, i.alt, i.width, i.height, i.fit,
    count(*) over ()
  from public.match_products(search_products.q, search_products.category) p
  join public.brands b on b.id = p.brand_id
  left join public.product_categories pc on pc.product_id = p.id and pc.is_primary
  left join public.categories c on c.id = pc.category_id
  left join public.categories parent on parent.id = c.parent_id
  left join lateral (
    select storage_path, alt, width, height, fit from public.product_images
    where product_id = p.id and is_published and kind = 'gallery' order by position limit 1
  ) i on true
  where (search_products.brand is null or b.slug = any (search_products.brand))
    and (min_price is null or p.max_price_usd_minor >= min_price)
    and (max_price is null or p.base_price_usd_minor <= max_price)
    and (search_products.size is null or p.sizes && search_products.size)
    and (search_products.adapter is null or p.adapters && search_products.adapter)
    -- With a size chosen, "in stock" means that size is in stock.
    and (not coalesce(in_stock, false) or (p.availability <> 'out_of_stock'
      and (search_products.size is null or p.sizes_in_stock && search_products.size)))
  order by
    case when sort = 'price-asc' then p.base_price_usd_minor end asc,
    case when sort = 'price-desc' then p.base_price_usd_minor end desc,
    case when sort = 'name' then p.title end asc,
    case when sort = 'newest' then p.created_at end desc,
    case when coalesce(sort, 'featured') = 'featured' and nullif(trim(search_products.q), '') is not null
      then extensions.word_similarity(search_products.q, p.title) end desc,
    (p.availability = 'out_of_stock'), p.is_best_seller desc, p.sort_weight desc, p.created_at desc, p.id
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset (greatest(coalesce(page, 1), 1) - 1) * least(greatest(coalesce(page_size, 24), 1), 100);
$$;

-- What the filter panel offers for a category or search, before filters apply.
create function public.product_facets(q text default null, category text default null) returns jsonb
language sql stable set search_path = '' as $$
  with matched as (select * from public.match_products(product_facets.q, product_facets.category))
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'min_price', (select min(base_price_usd_minor) from matched),
    'max_price', (select max(max_price_usd_minor) from matched),
    'brands', (select coalesce(jsonb_agg(to_jsonb(x) order by x.name), '[]') from (
      select b.slug, b.name, count(*) from matched m join public.brands b on b.id = m.brand_id group by b.slug, b.name) x),
    'sizes', (select coalesce(jsonb_agg(to_jsonb(x) order by x.count desc, x.value), '[]') from (
      select s.value, count(*) from matched m, unnest(m.sizes) as s (value) group by s.value) x),
    'adapters', (select coalesce(jsonb_agg(to_jsonb(x) order by x.value), '[]') from (
      select a.value, count(*) from matched m, unnest(m.adapters) as a (value) group by a.value) x),
    'categories', (select coalesce(jsonb_agg(to_jsonb(x) order by x.sort_order), '[]') from (
      select top.slug, top.name, top.sort_order, count(distinct m.id) from matched m
      join public.product_categories pc on pc.product_id = m.id and pc.is_primary
      join public.categories c on c.id = pc.category_id
      join public.categories top on top.id = coalesce(c.parent_id, c.id)
      group by top.slug, top.name, top.sort_order) x)
  );
$$;

revoke execute on function public.refresh_product_rollups(uuid[]) from public, anon, authenticated;
revoke execute on function public.refresh_changed_products(), public.refresh_renamed() from public, anon, authenticated;
grant execute on function public.refresh_product_rollups(uuid[]) to service_role;
grant execute on function public.match_products(text, text), public.product_facets(text, text),
  public.search_products(text, text, text[], integer, integer, boolean, text, integer, integer, text[], text[]) to anon, authenticated, service_role;
