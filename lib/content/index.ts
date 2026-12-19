import "server-only";
import { notServed } from "@/config/commerce";
import { siteConfig } from "@/config/site";
import { isLive } from "@/lib/data/live";
import type { Product } from "@/lib/data/types";
import { createCatalogueClient } from "@/lib/supabase/server";
import { assetUrl } from "./assets";
import { sampleDealers, sampleFaqs, samplePromo, sampleVehicles } from "./sample";
import {
  fitmentPositions,
  type Banner, type Dealer, type Faq, type FileLink, type Fitment, type FitmentPosition, type ProductExtras, type Promo, type Review, type Vehicle, type Video,
} from "./types";

/**
 * Everything on the site that is neither a product nor fixed page copy.
 * Reads Supabase when the catalogue does, the samples in ./sample.ts otherwise.
 */
type Result<T> = { data: T | null; error: { code?: string; message: string } | null };

/** Table, column or function not found: the migration has not run on this project yet. */
const notMigrated = new Set(["PGRST202", "PGRST205", "42P01", "42703", "42883"]);

async function read<T>(name: string, query: (client: NonNullable<ReturnType<typeof createCatalogueClient>>) => PromiseLike<Result<unknown>>, sample: T): Promise<T> {
  if (!isLive) return sample;
  const { data, error } = await query(createCatalogueClient({ cached: true })!);
  if (!error) return data as T;
  if (!notMigrated.has(error.code ?? "")) throw new Error(`Content ${name} failed: ${error.message}`);
  console.warn(`Content ${name} is not in the database yet. Run the migrations. Showing the sample.`);
  return sample;
}

const rows = <T>(table: string, order: string[], sample: T[]) =>
  read<T[]>(table, (client) => {
    let query = client.from(table).select("*");
    for (const column of order) query = query.order(column);
    return query;
  }, sample);

interface SettingRow { key: string; value: unknown }
const sampleSettings: SettingRow[] = [{ key: "promo", value: samplePromo }];

async function getSetting<T>(key: string): Promise<T | null> {
  return ((await rows("site_settings", ["key"], sampleSettings)).find((row) => row.key === key)?.value as T) ?? null;
}

export async function getAnnouncement(): Promise<string> {
  return (await getSetting<{ text?: string }>("announcement"))?.text || siteConfig.announcement;
}

export async function getPromo(): Promise<Promo | null> {
  const promo = await getSetting<Promo>("promo");
  return promo?.enabled && promo.text ? promo : null;
}

interface BannerRow { id: string; title: string; body: string; image_path: string | null; cta_label: string; cta_url: string }

/** Empty means the hero shows its built-in slides. */
export async function getHeroBanners(): Promise<Banner[]> {
  return (await rows<BannerRow>("banners", ["position", "created_at"], [])).map((row) => ({
    id: row.id, title: row.title, body: row.body, image: row.image_path && assetUrl(row.image_path),
    cta: row.cta_label && row.cta_url ? { label: row.cta_label, href: row.cta_url } : null,
  }));
}

interface VideoRow { id: string; title: string; note?: string; youtube_id: string | null; file_path?: string | null; poster_path: string | null }
const toVideo = (row: VideoRow): Video => ({
  id: row.id, title: row.title, note: row.note, youtubeId: row.youtube_id,
  src: row.file_path ? assetUrl(row.file_path) : null, poster: row.poster_path && assetUrl(row.poster_path),
});

export async function getSiteVideos(): Promise<Video[]> {
  return (await rows<VideoRow>("site_videos", ["position", "created_at"], [])).map(toVideo);
}

interface DealerRow extends Omit<Dealer, "countryCode" | "isSample"> { country_code: string; source: string }

export async function getDealers(): Promise<Dealer[]> {
  const sample = sampleDealers.map(({ countryCode, ...dealer }) => ({ ...dealer, country_code: countryCode, source: "seed_dummy" }));
  return (await rows<DealerRow>("dealers", ["region", "country_code", "position", "city"], sample)).map((row) => ({
    id: row.id, name: row.name, type: row.type, region: row.region, countryCode: row.country_code, city: row.city, address: row.address,
    phone: row.phone, whatsapp: row.whatsapp, email: row.email, website: row.website, isSample: row.source === "seed_dummy",
  }));
}

interface FileRow { id: string; title: string; category?: string; type?: string; file_path: string; size_bytes: number; updated_at?: string }
const documentKinds: Record<string, string> = { manual: "Manual", datasheet: "Datasheet", certificate: "Certificate" };
const toFile = (row: FileRow): FileLink => ({
  id: row.id, title: row.title, kind: documentKinds[row.type ?? ""] ?? row.category ?? "", url: assetUrl(row.file_path),
  sizeBytes: row.size_bytes, updatedAt: row.updated_at,
});

export async function getCatalogues(): Promise<FileLink[]> {
  return (await rows<FileRow>("catalogues", ["position", "title"], [])).map(toFile);
}

interface FaqRow { group: string; question: string; answer_md: string }

export async function getFaqs(): Promise<Faq[]> {
  const found = (await rows<FaqRow>("faqs", ["position"], [])).map((row) => ({ group: row.group, question: row.question, answer: row.answer_md }));
  return found.length > 0 ? found : sampleFaqs;
}

/** Countries a customer can browse from but not order to. */
export async function getUnservedCountries(): Promise<string[]> {
  const flagged = await read<{ iso2: string }[]>("countries", (client) => client.from("countries").select("iso2").eq("ships_to", false), []);
  return [...new Set([...notServed, ...flagged.map(({ iso2 }) => iso2)])];
}

interface VehicleRow { make: string; model: string; year_from: number; year_to: number; is_sample?: boolean }
const toVehicle = (row: VehicleRow): Vehicle => ({ make: row.make, model: row.model, yearFrom: row.year_from, yearTo: row.year_to, isSample: row.is_sample ?? false });

/** PostgREST answers with at most this many rows at a time. */
const PAGE = 1000;

/** Every make, model and span of years, for the pickers. */
export async function getVehicles(): Promise<Vehicle[]> {
  if (!isLive) return sampleVehicles;
  const found: VehicleRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const page = await read<VehicleRow[] | null>("vehicle_options", (client) => client.rpc("vehicle_options").range(from, from + PAGE - 1), null);
    if (!page) return sampleVehicles;
    found.push(...page);
    if (page.length < PAGE) return found.map(toVehicle);
  }
}

export async function getFitment(make: string, model: string, year: number): Promise<{ fitments: Fitment[]; isSample: boolean }> {
  const sample = sampleVehicles
    .filter((car) => car.make === make && car.model === model && year >= car.yearFrom && year <= car.yearTo)
    .flatMap((car) => car.fitments.map((entry) => ({ ...entry, is_sample: true })));
  const found = await read("vehicle_fitment", (client) => client.rpc("vehicle_fitment", { vehicle_make: make, vehicle_model: model, vehicle_year: year }), sample);
  return {
    fitments: found.map(({ position, size, adapter, note }) => ({ position, size, adapter, note })),
    isSample: found.some((entry) => entry.is_sample),
  };
}

/** Cars that take one of the product's sizes, for the teaser on its page. */
export async function getVehiclesFor(product: Product, limit = 6): Promise<{ vehicles: Vehicle[]; total: number }> {
  const positions = (Object.keys(fitmentPositions) as FitmentPosition[]).filter((key) => fitmentPositions[key].collection === product.category);
  if (positions.length === 0 || product.sizes.length === 0) return { vehicles: [], total: 0 };
  const matches = sampleVehicles.filter((car) => car.fitments.some((entry) => positions.includes(entry.position) && product.sizes.includes(entry.size)));
  const sample = matches.slice(0, limit).map((car) => ({ make: car.make, model: car.model, year_from: car.yearFrom, year_to: car.yearTo, is_sample: true, total: matches.length }));
  const found = await read("vehicles_for_sizes", (client) =>
    client.rpc("vehicles_for_sizes", { wanted_positions: positions, wanted_sizes: product.sizes, max_rows: limit }), sample);
  return { vehicles: found.map(toVehicle), total: found[0]?.total ?? 0 };
}

interface ExtrasRow {
  videos: VideoRow[];
  documents: FileRow[];
  ratings: Record<string, number>;
  reviews: { id: string; rating: number; title: string; body: string; author_name: string; verified_purchase: boolean; created_at: string }[];
}
const noExtras: ExtrasRow = { videos: [], documents: [], ratings: {}, reviews: [] };

export async function getProductExtras(slug: string): Promise<ProductExtras> {
  const row = (await read<ExtrasRow | null>("product_extras", (client) => client.rpc("product_extras", { product_slug: slug }), noExtras)) ?? noExtras;
  return {
    videos: row.videos.map(toVideo),
    documents: row.documents.map(toFile),
    ratings: row.ratings,
    reviews: row.reviews.map((review): Review => ({
      id: review.id, rating: review.rating, title: review.title, body: review.body, author: review.author_name,
      verified: review.verified_purchase, createdAt: review.created_at,
    })),
  };
}

export * from "./types";
