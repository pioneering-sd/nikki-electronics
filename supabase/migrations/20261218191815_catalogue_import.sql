-- Import support: one transaction per product, and protection for edits made by hand.

-- Supabase Studio connects as postgres, the importer as service_role. An edit
-- from Studio marks the product so a later import leaves it alone.
create function public.is_studio_edit() returns boolean
language sql stable set search_path = '' as $$
  select current_user in ('postgres', 'supabase_admin') and pg_trigger_depth() <= 1
$$;

create function public.mark_product_edited() returns trigger
language plpgsql set search_path = '' as $$
declare
  -- Values other triggers maintain. Changing only these is not an edit.
  derived constant text[] := array['base_price_usd_minor', 'max_price_usd_minor', 'compare_at_usd_minor', 'availability', 'sizes',
    'sizes_in_stock', 'adapters', 'search_keywords', 'search_vector', 'updated_at', 'source_synced_at'];
begin
  if public.is_studio_edit() and new.manually_edited = old.manually_edited
    and (to_jsonb(new) - derived) is distinct from (to_jsonb(old) - derived) then
    new.manually_edited = true;
  end if;
  return new;
end;
$$;

create trigger products_mark_edited before update on public.products
for each row execute function public.mark_product_edited();

create function public.mark_parent_edited() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_studio_edit() then
    update public.products set manually_edited = true
    where id = coalesce(new.product_id, old.product_id) and not manually_edited;
  end if;
  return null;
end;
$$;

create trigger product_variants_mark_edited after insert or update or delete on public.product_variants
for each row execute function public.mark_parent_edited();
create trigger product_images_mark_edited after insert or update or delete on public.product_images
for each row execute function public.mark_parent_edited();
create trigger product_specs_mark_edited after insert or update or delete on public.product_specs
for each row execute function public.mark_parent_edited();
create trigger product_options_mark_edited after insert or update or delete on public.product_options
for each row execute function public.mark_parent_edited();
create trigger product_box_contents_mark_edited after insert or update or delete on public.product_box_contents
for each row execute function public.mark_parent_edited();
create trigger product_categories_mark_edited after insert or update or delete on public.product_categories
for each row execute function public.mark_parent_edited();

-- Creates or updates one product with everything under it. Returns what it did:
-- created, updated or skipped. Matching is on (source, source_product_id) and
-- source_variant_id, so running it again changes nothing.
create function public.import_product(payload jsonb) returns text
language plpgsql set search_path = '' as $$
declare
  target public.products;
  target_id uuid;
  outcome text := 'updated';
  wanted_source public.product_source := (payload ->> 'source')::public.product_source;
begin
  select * into target from public.products
  where source = wanted_source and source_product_id = payload ->> 'source_product_id' for update;

  if target.manually_edited then
    return 'skipped';
  end if;

  if target.id is null then
    outcome := 'created';
    insert into public.products (slug, brand_id, title, source, source_product_id, is_published)
    select payload ->> 'slug', b.id, payload ->> 'title', wanted_source, payload ->> 'source_product_id', (payload ->> 'is_published')::boolean
    from public.brands b where b.slug = payload ->> 'brand'
    returning id into target_id;
    if target_id is null then
      raise exception 'Unknown brand %', payload ->> 'brand';
    end if;
  else
    target_id := target.id;
  end if;

  -- The slug is never changed after creation, so links keep working.
  update public.products set
    brand_id = (select b.id from public.brands b where b.slug = payload ->> 'brand'),
    title = payload ->> 'title',
    source_title = payload ->> 'source_title',
    key_specs = coalesce(payload ->> 'key_specs', key_specs),
    short_description = coalesce(payload ->> 'short_description', ''),
    description_md = coalesce(payload ->> 'description_md', ''),
    warranty = coalesce(payload ->> 'warranty', warranty),
    -- A source that does not carry these leaves them as they are.
    fitment = case when payload ? 'fitment' then array(select jsonb_array_elements_text(payload -> 'fitment')) else fitment end,
    features = coalesce(payload -> 'features', features),
    is_best_seller = coalesce((payload ->> 'is_best_seller')::boolean, is_best_seller),
    is_published = (payload ->> 'is_published')::boolean,
    source_url = payload ->> 'source_url',
    source_handle = payload ->> 'source_handle',
    source_synced_at = now()
  where id = target_id;

  delete from public.product_categories where product_id = target_id;
  insert into public.product_categories (product_id, category_id, is_primary)
  select target_id, c.id, c.slug = payload ->> 'primary_category'
  from public.categories c
  where c.slug = payload ->> 'primary_category' or c.slug in (select jsonb_array_elements_text(payload -> 'categories'));
  if not exists (select 1 from public.product_categories where product_id = target_id and is_primary) and (payload ->> 'is_published')::boolean then
    raise exception 'Unknown primary category %', payload ->> 'primary_category';
  end if;

  delete from public.product_options where product_id = target_id;
  insert into public.product_options (product_id, name, option_values, control, swatches, position)
  select target_id, o.value ->> 'name', array(select jsonb_array_elements_text(o.value -> 'values')),
    coalesce(o.value ->> 'control', 'chips'), coalesce(o.value -> 'swatches', '{}'), o.ordinality - 1
  from jsonb_array_elements(payload -> 'options') with ordinality as o;

  -- Variants keep their id, so fixed country prices attached to them survive.
  delete from public.product_variants
  where product_id = target_id and (source_variant_id is null
    or source_variant_id not in (select v ->> 'source_variant_id' from jsonb_array_elements(payload -> 'variants') v));
  insert into public.product_variants (product_id, source_variant_id, sku, options, price_usd_minor, compare_at_usd_minor,
    available, lead_time_note, weight_grams, position)
  select target_id, v ->> 'source_variant_id', v ->> 'sku', v -> 'options', (v ->> 'price_usd_minor')::integer,
    (v ->> 'compare_at_usd_minor')::integer, (v ->> 'available')::boolean, v ->> 'lead_time_note',
    (v ->> 'weight_grams')::integer, (v ->> 'position')::integer
  from jsonb_array_elements(payload -> 'variants') v
  on conflict (source_variant_id) do update set
    sku = excluded.sku, options = excluded.options, price_usd_minor = excluded.price_usd_minor,
    compare_at_usd_minor = excluded.compare_at_usd_minor, available = excluded.available,
    lead_time_note = excluded.lead_time_note, weight_grams = excluded.weight_grams, position = excluded.position
  where public.product_variants.product_id = target_id;

  if payload ? 'images' then
    delete from public.product_images
    where product_id = target_id and storage_path not in (select i ->> 'storage_path' from jsonb_array_elements(payload -> 'images') i);
    insert into public.product_images (product_id, variant_id, storage_path, alt, width, height, fit, position, kind, is_published, source_url, content_hash)
    select target_id, (select v.id from public.product_variants v where v.product_id = target_id and v.source_variant_id = i ->> 'source_variant_id'),
      i ->> 'storage_path', i ->> 'alt', (i ->> 'width')::integer, (i ->> 'height')::integer, coalesce(i ->> 'fit', 'contain'),
      (i ->> 'position')::integer, (i ->> 'kind')::public.product_image_kind, (i ->> 'is_published')::boolean, i ->> 'source_url', i ->> 'content_hash'
    from jsonb_array_elements(payload -> 'images') i
    -- is_published is left alone: approving or hiding a picture outlives the next import.
    on conflict (product_id, storage_path) do update set
      variant_id = excluded.variant_id, alt = excluded.alt, width = excluded.width, height = excluded.height, fit = excluded.fit,
      position = excluded.position, source_url = excluded.source_url, content_hash = excluded.content_hash;
  end if;

  delete from public.product_specs where product_id = target_id;
  insert into public.product_specs (product_id, label, value, spec_group, position)
  select target_id, s.value ->> 'label', s.value ->> 'value', s.value ->> 'group', s.ordinality - 1
  from jsonb_array_elements(payload -> 'specs') with ordinality as s;

  delete from public.product_box_contents where product_id = target_id;
  insert into public.product_box_contents (product_id, item, position)
  select target_id, b.value, b.ordinality - 1 from jsonb_array_elements_text(payload -> 'box_contents') with ordinality as b;

  return outcome;
end;
$$;

revoke execute on function public.import_product(jsonb), public.mark_product_edited(), public.mark_parent_edited() from public, anon, authenticated;
grant execute on function public.import_product(jsonb) to service_role;
