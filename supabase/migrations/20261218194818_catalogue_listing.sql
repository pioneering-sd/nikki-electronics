-- Adds what the listing pages need: a filter for several top-level categories,
-- a best seller filter, and one call that returns a whole product page.

drop function public.search_products(text, text, text[], integer, integer, boolean, text, integer, integer, text[], text[]);
drop function public.product_facets(text, text);

-- One page of results and the total. `category` narrows to one category and
-- its children, `top_categories` is the filter for several top-level ones. Null means no filter. Prices are USD cents.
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
  adapter text[] default null,
  top_categories text[] default null,
  best_sellers boolean default false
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
    and (top_categories is null or coalesce(parent.slug, c.slug) = any (top_categories))
    and (not coalesce(best_sellers, false) or p.is_best_seller)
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
create function public.product_facets(q text default null, category text default null, best_sellers boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  with matched as (
    select * from public.match_products(product_facets.q, product_facets.category) m
    where not coalesce(best_sellers, false) or m.is_best_seller
  )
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

-- Everything a product page shows. Null when the product does not exist or is not published.
create function public.product_detail(product_slug text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'title', p.title, 'key_specs', p.key_specs,
    'short_description', p.short_description, 'description_md', p.description_md,
    'warranty', p.warranty, 'fitment', p.fitment, 'features', p.features,
    'availability', p.availability, 'base_price_usd_minor', p.base_price_usd_minor, 'max_price_usd_minor', p.max_price_usd_minor,
    'sizes', p.sizes, 'sizes_in_stock', p.sizes_in_stock, 'adapters', p.adapters,
    'is_best_seller', p.is_best_seller, 'created_at', p.created_at, 'updated_at', p.updated_at,
    'seo_title', p.seo_title, 'seo_description', p.seo_description,
    'brand_slug', b.slug, 'brand_name', b.name,
    'category_slug', c.slug, 'category_name', coalesce(c.singular_name, c.name),
    'parent_slug', parent.slug, 'parent_name', coalesce(parent.singular_name, parent.name),
    'options', (select coalesce(jsonb_agg(jsonb_build_object('name', o.name, 'values', o.option_values, 'control', o.control, 'swatches', o.swatches) order by o.position), '[]')
      from public.product_options o where o.product_id = p.id),
    'variants', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'sku', v.sku, 'options', v.options, 'price_usd_minor', v.price_usd_minor,
        'available', v.available, 'lead_time_note', v.lead_time_note,
        'country_prices', (select coalesce(jsonb_object_agg(cp.country_code, cp.amount_minor / power(10::numeric, cur.decimals)), '{}')
          from public.product_country_prices cp join public.currencies cur on cur.code = cp.currency_code where cp.variant_id = v.id)
      ) order by v.position), '[]') from public.product_variants v where v.product_id = p.id),
    'images', (select coalesce(jsonb_agg(jsonb_build_object('path', i.storage_path, 'alt', i.alt, 'width', i.width, 'height', i.height, 'fit', i.fit, 'variant_id', i.variant_id) order by i.position), '[]')
      from public.product_images i where i.product_id = p.id and i.is_published and i.kind = 'gallery'),
    'specs', (select coalesce(jsonb_agg(jsonb_build_object('label', s.label, 'value', s.value, 'group', s.spec_group) order by s.position), '[]')
      from public.product_specs s where s.product_id = p.id),
    'box_contents', (select coalesce(jsonb_agg(x.item order by x.position), '[]') from public.product_box_contents x where x.product_id = p.id)
  )
  from public.products p
  join public.brands b on b.id = p.brand_id
  left join public.product_categories pc on pc.product_id = p.id and pc.is_primary
  left join public.categories c on c.id = pc.category_id
  left join public.categories parent on parent.id = c.parent_id
  where p.slug = product_detail.product_slug and p.is_published;
$$;

grant execute on function public.product_detail(text), public.product_facets(text, text, boolean),
  public.search_products(text, text, text[], integer, integer, boolean, text, integer, integer, text[], text[], text[], boolean)
  to anon, authenticated, service_role;
