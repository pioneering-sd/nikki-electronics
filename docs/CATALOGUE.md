# Managing the Diode catalogue

There are two ways to change products. Use Supabase Studio for small changes, and a spreadsheet for many products at once.

## Change one product in Supabase Studio

1. Sign in at supabase.com, open the Diode project and choose **Table Editor**.
2. Open the table for what you want to change (see below).
3. Find the row, double-click the cell, type the new value and save.

| To change | Table | Column |
| --- | --- | --- |
| Name | `products` | `title` |
| Short text under the name | `products` | `short_description` |
| Show or hide a product | `products` | `is_published` |
| Show in Best Sellers | `products` | `is_best_seller` |
| Price | `product_variants` | `price_usd_minor` |
| In stock or sold out | `product_variants` | `available` |
| Delivery note, such as "Ships in 2 weeks" | `product_variants` | `lead_time_note` |
| Specifications | `product_specs` | `label`, `value` |
| What is in the box | `product_box_contents` | `item` |
| Hide a photo | `product_images` | `is_published` |
| A fixed price for one country | `product_country_prices` | see below |

**Prices are in US cents, without a dot.** For $14.50, type `1450`.

A product has one row in `product_variants` for each combination, such as 22 inch with adapter B1. To find them, copy the `id` of the product from `products` and filter `product_variants` by `product_id`.

Do not change `slug`. It is the web address of the product, and old links would stop working.

### After you edit a product

Studio marks the product with `manually_edited = true`. Later X-7SEVEN imports then leave that product alone, including its stock and price. To hand it back to the import, set `manually_edited` to `false`. The next import replaces your changes.

### A fixed price for one country

Normally the site converts the US price. To set your own price, add a row to `product_country_prices`:

- `variant_id`: the `id` from `product_variants`
- `country_code`: two capital letters, such as `IN`
- `currency_code`: three capital letters, such as `INR`
- `amount_minor`: the price in the smallest unit. 1,299 rupees is `129900`. Yen has no smaller unit, so 1,900 yen is `1900`. Kuwaiti dinar has three decimals, so 3.750 dinar is `3750`.

## Add many products with a spreadsheet

Someone with the project on their computer runs the last step.

1. Open `docs/catalogue-template.csv` in Excel or Google Sheets. Delete the two example lines.
2. Write **one line for each variant**. A blade in 3 lengths and 2 adapters needs 6 lines. Lines with the same title and brand become one product.
3. Put all photos in one folder.
4. Save the sheet as **CSV UTF-8**.
5. Check it first. This changes nothing:

   ```bash
   npm run catalogue:csv -- products.csv photos/ --dry-run
   ```

   Every mistake is listed with its row number. If there is even one, nothing is loaded.
6. Run the same command without `--dry-run`.

| Column | What to write |
| --- | --- |
| `title` | Product name. Required on every line |
| `brand` | `Diode` or `X-7SEVEN`. Required on every line |
| `category` | Such as `Wiper Blades` or `LED Headlights > Top Level`. First line of the product is enough |
| `sku` | Your stock code. Leave empty if there is none |
| `option1_name`, `option1_value` | Such as `Length` and `22"`. Use options 2 and 3 for more choices. Leave empty if there is nothing to choose |
| `price_usd` | Such as `14.50`. Required on every line |
| `availability` | `in stock` or `out of stock`. Required on every line |
| `short_description` | One or two sentences |
| `specs` | `Label: value; Label: value` |
| `box_contents` | `1 wiper blade; 1 adapter` |
| `images` | File names in the order to show them, such as `blade-1.jpg; blade-2.jpg` |

Use the option names the site already filters by: `Length` and `Adapter` for wipers, `Bulb size` for bulbs.

Good to know:

- Loading the same sheet again updates the products. It does not add them twice.
- The title and options are how a product is recognized. If you change a title, it becomes a new product.
- A variant you remove from the sheet is removed from the product.
- If `images` is empty, the product keeps the photos it has. A new product without photos stays hidden.
- Products you edited in Studio are skipped.
- Photos look best at 1600 pixels or more on the long side.

## Placeholder products

Floor mats, accessories, the rear wiper blade and the wiper refill are examples, marked `seed_dummy` in the `source` column. When the real products are loaded, ask your developer to run `npm run catalogue:clear-dummy`. It removes the examples only.
