# Diode storefront

Product website for Diode, the automotive brand of Nikki Electronics. The catalogue and the enquiry forms run on Supabase. Without its keys the site shows a sample catalogue and the forms only check their fields. Login, checkout, orders, payments, email and the admin panel are not connected.

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Radix primitives.

## Run it

Needs Node 20.9 or later for the site, and Node 21 or later for the catalogue scripts.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the build
npm run lint
npm run typecheck
npm run test:e2e   # Playwright. Builds on sample data and never touches a real database
```

The first test run needs `npx playwright install chromium`. GitHub runs lint, typecheck, build and tests on every pull request.

[docs/FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md) lists every feature, where it lives and what is still sample data.

No environment variables are required, locally or on Vercel. Optional ones are listed in `.env.example`.

## Where to change things

| What | Where |
| --- | --- |
| Company name, tagline, announcement, contact details, WhatsApp number, social links | `config/site.ts` |
| Sales, dealer and support contacts, marketplaces | `config/site.ts` |
| Countries not shipped to, shipping estimates, dummy discount code | `config/commerce.ts` |
| Guides | `content/guides/*.mdx`, listed in `lib/guides.ts` |
| Menu and footer links | `config/navigation.ts` |
| Colors, type, radii, motion | `app/globals.css` |
| Logos | `public/brand/` |
| Sample products | `lib/data/mock/` |
| Product photos | `public/products/` |
| Exchange rates | `lib/currency/rates.ts` |

An empty string in `config/site.ts` means "client to supply". The site then shows a marked placeholder or leaves the link out.

Dashed "To confirm" notes mark facts the client still has to give us. Find them with `grep -rn ClientNote app`. The four legal pages carry placeholder text and say so at the top.

Products without a photo show a line drawing for their category. Adding an image to the product replaces it.

## Prices and currency

Prices are stored as `Money`: a USD base with optional fixed prices per country. `<Price />` is the only component that shows a price, and `lib/currency/format.ts` is the only place that converts one. A fixed local price always wins over a converted one.

The rates are dummy values. For live rates, replace `lib/currency/rates.ts` or its import in `components/currency/currency-provider.tsx`.

## Database and catalogue

Pages read through `lib/data/index.ts`, which picks the live catalogue (`lib/data/supabase/`) when the Supabase keys are set and the sample one (`lib/data/mock/`) when they are not. `DATA_SOURCE=mock` or `DATA_SOURCE=supabase` decides it by hand. Set the keys only after the products are loaded, otherwise the shop is empty.

Catalogue pages are kept for an hour. To show a change at once:

```bash
curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" https://<site>/api/revalidate
```

Contact and dealer enquiries are saved to `contact_enquiries` and `dealer_enquiries`. Read them in Supabase Studio. No email is sent.

### Environment variables

Copy `.env.example` to `.env.local`, which git ignores.

| Variable | Used by | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Site, scripts | Project address |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Site | Public. Reads published products and sends enquiries |
| `SUPABASE_SECRET_KEY` | Scripts, server | Bypasses row level security. Never prefix it with `NEXT_PUBLIC_`. On Vercel it runs the pack check, invoice uploads and shared rate limits. Without it, `/verify` says it is not working, uploads fail and limits are counted per server |
| `DATA_SOURCE` | Site | `supabase` or `mock`. Empty picks by keys |
| `REVALIDATE_SECRET` | Site | Needed by `POST /api/revalidate` |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_VERCEL_ANALYTICS` | Site | Loaded only after consent |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Site | Turnstile on the forms. Set both |
| `NEXT_PUBLIC_SENTRY_DSN` | Site | Error reports |

Older projects show an `anon` key and a `service_role` key. Put `anon` in the publishable variable. The scripts also read `SUPABASE_SERVICE_ROLE_KEY`.

### Commands, in order

```bash
npm run catalogue:crawl          # save X7's public product data to data/x7-raw (not in git)
npm run catalogue:normalise      # clean it into data/catalogue.normalised.json
npm run catalogue:review         # write data/import-review.md and .csv. Read these first

supabase login
supabase link --project-ref <ref>
supabase db push                 # create the tables
npm run db:types                 # write lib/supabase/database.types.ts

npm run catalogue:push -- --dry-run
npm run catalogue:push -- --limit 5
npm run catalogue:push
```

- The crawl reads one page every 1.5 seconds and keeps what it has. Delete `data/x7-raw` to fetch again.
- `npm run catalogue:normalise -- --from-dir <folder>` works from exported JSON files instead.
- Correct a product title in `data/title-overrides.json`, then normalise again.
- Pictures named in `data/excluded-images.json` are never downloaded or uploaded.
- `--only <handle>` pushes one product.
- The normalised catalogue, the review files and the excluded-pictures list hold supplier content, so git ignores them. Keep a copy: `catalogue:push` needs them.

### Running the import again

- Products are matched by their X7 id, so nothing is duplicated and product addresses never change.
- A product edited in Supabase Studio gets `manually_edited = true`, and imports skip it completely, stock and price included. Set it back to `false` to let the next import update it.
- Photos are compared by content. Only new ones are uploaded. Photos hidden or approved by hand stay that way.
- An interrupted push carries on when you run it again.
- Migrations run as the same database user as Studio. One that updates product rows marks them as edited too.

`products.source` says where a product came from: `x7_import`, `manual` (Diode's own and spreadsheet products) or `seed_dummy` (placeholders). `npm run catalogue:clear-dummy` lists the placeholders, and `npm run catalogue:clear-dummy -- --yes` deletes them.

To add or edit products without code, see [docs/CATALOGUE.md](docs/CATALOGUE.md).

## Other content

These tables are edited in Supabase Studio. Changes show within the hour, or at once with `/api/revalidate`.

| Table | Shows on |
| --- | --- |
| `site_settings` | `announcement` is `{"text": "..."}`. `promo` is `{"enabled": true, "text": "...", "code": "...", "link": {"label": "...", "href": "/..."}}` |
| `banners` | Home page slides. With none active, the built-in slides show |
| `site_videos`, `product_videos` | Home page row and product gallery. A YouTube ID, or for products a file in `site-assets` |
| `product_documents`, `catalogues` | Product page downloads and `/catalogue`. Files go in `site-assets` |
| `dealers`, `faqs`, `vehicles`, `vehicle_fitments` | `/dealers/locations`, `/faq`, `/fitment` |
| `reviews` | Product pages, only with `status = 'approved'` |
| `authenticity_codes` | `/verify`. Capitals and digits, no dashes |
| `notify_requests`, `warranty_registrations` | Not shown. Filled by the forms. No email is sent |

```bash
npm run content:seed                              # sample dealers, vehicles, FAQs, promo and codes
npm run content:clear-dummy                       # removes them, and nothing else
npm run catalogue:fitment -- cars.csv             # checks a vehicle list. Template: docs/fitment-template.csv
npm run catalogue:fitment -- cars.csv --write     # saves it
```

Run migrations before deploying code that needs them. Pages fall back to samples without the new tables, but the contact and dealer forms cannot save.

## Third-party content

The X-7SEVEN product data and photos belong to X-7SEVEN. Before opening the site to the public with them, make sure its written confirmation that Diode may use them is on file.

## Link previews and search engines

Every page has Open Graph tags, and products and collections get their own preview image. Check these after deploying:

- Preview links only unfurl in WhatsApp and similar apps if the deployment is public. On Vercel, turn off Deployment Protection for it or share the production domain.
- Every page is `noindex` until `NEXT_PUBLIC_ALLOW_INDEXING=true` is set and the site is rebuilt.
- At launch, set `NEXT_PUBLIC_SITE_URL` to the final domain.
