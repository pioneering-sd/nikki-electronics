# Feature matrix, phase 2B

Last checked 19 December 2026. "Before" is the state when phase 2B started.

| Feature | Before | Now | Where | Notes |
| --- | --- | --- | --- | --- |
| Skip links | partial | done | `components/layout/skip-links.tsx` | Content on every page, product information on product pages |
| Top bar social icons | partial | done | `components/brand/social-icons.tsx` | Hidden one by one. All empty today: addresses needed |
| Floating support button | missing | done | `components/support/support-button.tsx` | Hidden until a WhatsApp number is set. Sits above the mobile cart bar |
| Breadcrumbs and BreadcrumbList | done | done | `components/ui/breadcrumbs.tsx` | Same list feeds both |
| Predictive search | missing | done | `components/search/search-palette.tsx`, `app/api/search` | Cmd K or /. Recent searches stay on the device |
| Cookie consent | missing | done | `components/consent/` | Reopens from the footer. No analytics IDs are set yet |
| Country suggestion | missing | done | `proxy.ts`, `components/currency/country-suggestion.tsx` | Needs Vercel's country header, so it never shows locally |
| Countries not served | missing | done | `countries.ships_to`, `config/commerce.ts` | Nothing is marked yet: list needed |
| Promo strip | missing | done | `components/home/promo-strip.tsx` | Sample offer DEMO10 |
| Marketplaces | missing | done | `components/home/marketplaces.tsx` | Hidden: no shops given |
| Home video row | partial | done | `components/home/video-row.tsx` | Hidden: no videos given. YouTube loads only after a click |
| Hero and announcement from the database | missing | done | `components/home/hero.tsx` | Built-in slides when no banner is active |
| Product videos | missing | done | `components/product/product-gallery.tsx` | None given |
| Lightbox with counter, keys, swipe, zoom | partial | done | `components/product/product-gallery.tsx` |  |
| Share dialog | missing | done | `components/saved/share-button.tsx` |  |
| Delivery and returns estimate | partial | done | `components/product/delivery-estimate.tsx` | Days and costs are dummy values |
| Product documents | missing | done | `components/content/file-list.tsx` | None given |
| Fits these vehicles | missing | done | `components/fitment/fits-vehicles.tsx` | Sample vehicles, labelled |
| Reviews | missing | done | `components/reviews/reviews.tsx` | Approved only. None exist, so nothing shows and no rating is published |
| Notify me | missing | done | `components/product/notify-form.tsx` | Saved only. Nobody is emailed until email is connected |
| Wishlist, compare, recently viewed | missing | done | `lib/saved-lists.ts`, `components/saved/` | On the device, no account |
| "(n in cart)" | missing | done | `components/product/buy-box.tsx` |  |
| /compare | missing | done | `app/compare` | Up to four, shareable link |
| /wishlist | missing | done | `app/wishlist` |  |
| Find Your Fit | partial | done | `app/fitment`, `components/fitment/` | 15 made-up vehicles. Real list needed |
| Fitment CSV import | missing | partial | `scripts/catalogue/import-fitment.ts` | File check tested. Saving to a database (`--write`) is not tested yet |
| Reference pages | missing | done | `content/guides/`, `components/guides/tables.tsx` | Adapter descriptions follow the supplied chart |
| /guides and three articles | missing | done | `app/guides` |  |
| /dealers/locations | missing | done | `app/dealers/locations` | 8 sample dealers. No map, which the brief made optional |
| /catalogue | missing | done | `app/catalogue` | Placeholder: no PDFs given |
| /warranty | missing | done | `app/warranty` | Terms need the client. Invoice upload needs the secret key on the server |
| /verify | missing | done | `app/verify`, `app/actions/verify.ts` | 5 demo codes. Needs the secret key on the server |
| /cookies, /accessibility | missing | done | `app/cookies`, `app/accessibility` |  |
| Cart: discount, shipping, note, quote | missing | done | `components/cart/order-summary.tsx`, `quote-dialog.tsx` | Dummy code and shipping figures |
| Checkout | missing | missing |  | Out of scope. The button still says "available soon" |
| Newsletter signup | partial | partial | `components/forms/newsletter-form.tsx` | Not in this brief. Still says "available soon" |
| Contact departments and enquiry type | partial | done | `app/contact`, `config/enquiries.ts` | Numbers and addresses needed |
| Dealer page minimum order | partial | done | `app/dealers/page.tsx` | Quantity needed |
| FAQ with search | partial | done | `app/faq`, `components/faq/faq-list.tsx` | 26 answers. Unfinished ones are kept out of FAQPage data |
| Form protection | partial | done | `components/forms/form-parts.tsx`, `lib/server/` | Trap field, server checks, rate limit. Turnstile is untested: no key |
| Data model and access rules | missing | done | `supabase/migrations/20261219174944_storefront_features.sql` | Applied to the live database on 20 December 2026 |
| Generated database types | missing | done | `lib/supabase/database.types.ts` | `npm run db:types` writes it again after a migration |
| Google Merchant feed | missing | done | `app/feeds/google-merchant.xml` | One item per option. Products without a photo are left out |
| Article and FAQPage data | missing | done | `lib/seo/json-ld.ts` |  |
| Sitemap, metadata, preview images | partial | done | `app/sitemap.ts` | Guides have their own preview image, other new pages share the default |
| Playwright tests | missing | done | `tests/` | 32 tests, each on desktop and phone |
| GitHub Actions | missing | done | `.github/workflows/ci.yml` | First run happens on the first push |
| Sentry | missing | done | `instrumentation.ts`, `instrumentation-client.ts` | Untested with a real project: no DSN |
| /api/health | missing | done | `app/api/health` |  |

## Sample data to replace

Rows in the database carry `source = 'seed_dummy'`. `npm run content:clear-dummy` removes them.

- Dealers (8), vehicles (15), pack codes (5), FAQs (26), promo offer
- Discount code DEMO10 and all shipping costs and days, in `config/commerce.ts`
- Exchange rates, in `lib/currency/rates.ts`

## To confirm with the client

**Contacts:** WhatsApp number and email for Sales, Dealers and Support. Main email, phone, registered address, office hours and time zone. Social media addresses. Marketplace links.

**Company:** year founded and city. Who designs and who makes Diode parts. Countries already served.

**Delivery:** countries you do not ship to. Couriers, delivery times and costs. Packing time. Lead time for floor mats. Cut-off for changing an order.

**Returns:** return period. Who pays postage when a part is fine but does not fit.

**Warranty:** period for each category. Repair, replacement or refund. Exclusions. Reply time. Who pays postage on a claim. Whether registration is required.

**Dealers:** minimum order. Discount tiers. Support hours and channel. Minimum quantities for private label and custom packs.

**Genuine check:** which packs carry a code, and the list of codes.

**Files:** vehicle list, catalogues as PDF, manuals, datasheets, certificates and videos.

**Legal:** final text for the privacy, terms, shipping and refund pages.
