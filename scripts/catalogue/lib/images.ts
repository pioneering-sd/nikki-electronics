import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { IMAGE_SIZES } from "./estimate";
import { imageCacheDir } from "./paths";
import { mapLimit, sleep, withRetries } from "./retry";
import type { Store, StoredProduct } from "./store";
import type { CatalogueImage, CatalogueProduct } from "./types";

const USER_AGENT = "DiodeCatalogueImporter/1.0 (product catalogue import, read only)";
/** Remote photos come from X7's shop CDN only. Anything else in the file is a mistake. */
const ALLOWED_HOSTS = new Set(["cdn.shopify.com"]);
/** Under the agreed ceiling of two requests a second. */
const GAP_MS = 600;
const UPLOADS_AT_ONCE = 3;
const QUALITY = { 600: 78, 1600: 80 };

const hashOf = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");

let nextSlot = 0;
async function download(url: string): Promise<Buffer> {
  if (!ALLOWED_HOSTS.has(new URL(url).host)) throw new Error(`Image host not allowed: ${url}`);
  const cached = join(imageCacheDir, hashOf(url));
  if (existsSync(cached)) return readFile(cached);
  const body = await withRetries(async () => {
    const slot = Math.max(Date.now(), nextSlot);
    nextSlot = slot + GAP_MS;
    await sleep(slot - Date.now());
    const response = await fetch(url, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(60_000) });
    if (response.status === 429) nextSlot = Date.now() + Math.max(10_000, Number(response.headers.get("retry-after")) * 1000 || 0);
    if (!response.ok) throw new Error(`${response.status} from ${url}`);
    return Buffer.from(await response.arrayBuffer());
  });
  await mkdir(imageCacheDir, { recursive: true });
  await writeFile(`${cached}.part`, body);
  await rename(`${cached}.part`, cached);
  return body;
}

const load = (source: string) => (/^https?:/.test(source) ? download(source) : readFile(source));

/** WebP at each size, upright, never enlarged. sharp drops EXIF, GPS and colour profiles. */
async function render(original: Buffer) {
  return Promise.all(IMAGE_SIZES.map(async (size) => {
    const { data, info } = await sharp(original).rotate()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: QUALITY[size] }).toBuffer({ resolveWithObject: true });
    return { size, data, width: info.width, height: info.height };
  }));
}

export interface StoredImage extends CatalogueImage {
  storagePath: string;
  contentHash: string;
}

/** Remembers finished uploads, so an interrupted run carries on where it stopped. */
const manifestFile = join(imageCacheDir, "uploaded.json");
let manifest: Record<string, string> | undefined;
async function readManifest() {
  manifest ??= existsSync(manifestFile) ? (JSON.parse(await readFile(manifestFile, "utf8")) as Record<string, string>) : {};
  return manifest;
}

const folderOf = (product: CatalogueProduct) => `${product.brand}/${product.slug}`;
const numberIn = (path: string) => Number(/\/(\d+)$/.exec(path)?.[1] ?? 0);

/**
 * Uploads what is missing and returns the images with their storage paths.
 * The stored path has no size: "<brand>/<slug>/<n>" stands for <n>-600.webp and <n>-1600.webp.
 */
export async function storeImages(product: CatalogueProduct, existing: StoredProduct | undefined, store: Store): Promise<StoredImage[]> {
  const done = await readManifest();
  const originals = await mapLimit(product.images, UPLOADS_AT_ONCE, async (image) => {
    const original = await load(image.source);
    return { image, original, hash: hashOf(original) };
  });
  // The same file twice in one product is shown once.
  const unique = originals.filter((entry, index) => originals.findIndex((other) => other.hash === entry.hash) === index);

  const known = new Map((existing?.images ?? []).map((image) => [image.contentHash, image.storagePath]));
  let last = Math.max(0, ...(existing?.images ?? []).map((image) => numberIn(image.storagePath)));
  const placed = unique.map((entry) => ({
    ...entry,
    isNew: !known.has(entry.hash),
    path: known.get(entry.hash) ?? `${folderOf(product)}/${(last += 1)}`,
  }));

  const stored = await mapLimit(placed, UPLOADS_AT_ONCE, async ({ image, original, hash, isNew, path }) => {
    const renditions = await render(original);
    const key = `${store.name}/${path}`;
    if (isNew && done[key] !== hash) {
      for (const { size, data } of renditions) await withRetries(() => store.upload(`${path}-${size}.webp`, data));
      done[key] = hash;
    }
    const { width, height } = renditions[renditions.length - 1];
    return { ...image, width, height, storagePath: path, contentHash: hash };
  });
  await mkdir(imageCacheDir, { recursive: true });
  await writeFile(manifestFile, JSON.stringify(done));
  return stored;
}
