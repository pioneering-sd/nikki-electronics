import { createClient } from "@supabase/supabase-js";
import { adminCredentials } from "./env";
import { IMAGE_SIZES } from "./estimate";
import type { ImportPayload } from "./payload";

const BUCKET = "product-images";

export interface StoredProduct {
  id: string;
  source: string;
  sourceProductId: string | null;
  manuallyEdited: boolean;
  images: { storagePath: string; contentHash: string | null }[];
}

/** Everything the importer does to the outside world. Tests swap in their own. */
export interface Store {
  /** Names the target, so uploads to one project are not mistaken for another's. */
  name: string;
  listProducts(): Promise<StoredProduct[]>;
  upload(path: string, body: Buffer): Promise<void>;
  importProduct(payload: ImportPayload): Promise<"created" | "updated" | "skipped">;
  /** Deletes placeholder products and their files. Returns how many products went. */
  clearDummies(): Promise<number>;
}

interface Row {
  id: string;
  source: string;
  source_product_id: string | null;
  manually_edited: boolean;
  product_images: { storage_path: string; content_hash: string | null }[];
}

/** Null when .env.local has no keys yet. */
export function supabaseStore(): Store | null {
  const credentials = adminCredentials();
  if (!credentials) return null;
  const client = createClient(credentials.url, credentials.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const bucket = client.storage.from(BUCKET);

  return {
    name: new URL(credentials.url).host,

    async listProducts() {
      const rows: Row[] = [];
      for (let from = 0; ; from += 500) {
        const { data, error } = await client.from("products")
          .select("id, source, source_product_id, manually_edited, product_images (storage_path, content_hash)")
          .order("id").range(from, from + 499).returns<Row[]>();
        if (error) throw new Error(`Could not read products: ${error.message}. Has supabase db push been run?`);
        rows.push(...data);
        if (data.length < 500) break;
      }
      return rows.map((row) => ({
        id: row.id,
        source: row.source,
        sourceProductId: row.source_product_id,
        manuallyEdited: row.manually_edited,
        images: row.product_images.map((image) => ({ storagePath: image.storage_path, contentHash: image.content_hash })),
      }));
    },

    async upload(path, body) {
      // A path always holds the same picture, so browsers may keep it for a year.
      const { error } = await bucket.upload(path, body, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
      if (error) throw new Error(`Upload of ${path} failed: ${error.message}`);
    },

    async importProduct(payload) {
      const { data, error } = await client.rpc("import_product", { payload });
      if (error) throw new Error(error.message);
      return data;
    },

    async clearDummies() {
      const files = (await this.listProducts()).filter((product) => product.source === "seed_dummy")
        .flatMap((product) => product.images).flatMap(({ storagePath }) => IMAGE_SIZES.map((size) => `${storagePath}-${size}.webp`));
      const { data, error } = await client.from("products").delete().eq("source", "seed_dummy").select("id");
      if (error) throw new Error(error.message);
      if (files.length > 0) {
        const removed = await bucket.remove(files);
        if (removed.error) throw new Error(`Products deleted, but not their photos: ${removed.error.message}`);
      }
      return data.length;
    },
  };
}
