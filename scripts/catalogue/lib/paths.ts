import { join } from "node:path";

export const root = process.cwd();
export const dataDir = join(root, "data");
export const rawDir = join(dataDir, "x7-raw");
export const imageCacheDir = join(dataDir, "image-cache");
export const normalisedFile = join(dataDir, "catalogue.normalised.json");
/** Pictures to leave out, as { reason: [file name] }. */
export const excludedImagesFile = join(dataDir, "excluded-images.json");
export const overridesFile = join(dataDir, "title-overrides.json");

export const SOURCE_HOST = "https://www.x7seven.com";
