# Diode storefront

Product website for Diode, the automotive brand of Nikki Electronics. This is the UI phase: every page is built and runs on sample data. Login, checkout, orders, payments, email and the admin panel are not connected.

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Radix primitives.

## Run it

Needs Node 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the build
npm run lint
npm run typecheck
```

No environment variables are required, locally or on Vercel. Optional ones are listed in `.env.example`.

## Where to change things

| What | Where |
| --- | --- |
| Company name, tagline, announcement, contact details, WhatsApp number, social links | `config/site.ts` |
| Menu and footer links | `config/navigation.ts` |
| Colors, type, radii, motion | `app/globals.css` |
| Logos | `public/brand/` |
| Sample products | `lib/data/mock/` |
| Product photos | `public/products/` |
| Exchange rates | `lib/currency/rates.ts` |

An empty string in `config/site.ts` means "client to supply". The site then shows a marked placeholder or an "Available soon" message instead of a broken link.

Dashed "To confirm" notes mark facts the client still has to give us. Find them with `grep -rn ClientNote app`. The four legal pages carry placeholder text and say so at the top.

Products without a photo show a line drawing for their category. Adding an image to the product replaces it.

## Prices and currency

Prices are stored as `Money`: a USD base with optional fixed prices per country. `<Price />` is the only component that shows a price, and `lib/currency/format.ts` is the only place that converts one. A fixed local price always wins over a converted one.

The rates are dummy values. For live rates, replace `lib/currency/rates.ts` or its import in `components/currency/currency-provider.tsx`.

## Connecting Supabase

Pages read data only through `lib/data/index.ts`, and its functions are already async.

1. Create a project and run `supabase/migrations/20261216000000_initial_schema.sql`. It creates the catalogue tables, row level security and the `product-images` bucket. Visitors can read published products and send a dealer enquiry. They cannot read enquiries.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Replace the function bodies in `lib/data/index.ts` with queries through `createCatalogueClient()` from `lib/supabase/server.ts`. Keep the return types and the pages need no changes.
4. Upload photos to the bucket under the same paths as `public/products/`, then set `NEXT_PUBLIC_PRODUCT_IMAGE_SOURCE=supabase`.
5. Set `dynamicParams` to `true` in `app/products/[slug]/page.tsx` and `app/collections/[slug]/page.tsx`, so products added after a build get a page. Choose a `revalidate` time as well.

`SUPABASE_SECRET_KEY` bypasses row level security. Use it only on the server.

## Link previews and search engines

Every page has Open Graph tags, and products and collections get their own preview image. Check these after deploying:

- Preview links only unfurl in WhatsApp and similar apps if the deployment is public. On Vercel, turn off Deployment Protection for it or share the production domain.
- Every page is `noindex` until `NEXT_PUBLIC_ALLOW_INDEXING=true` is set and the site is rebuilt.
- At launch, set `NEXT_PUBLIC_SITE_URL` to the final domain.
