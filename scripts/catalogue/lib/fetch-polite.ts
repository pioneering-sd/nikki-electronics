import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { rawDir, SOURCE_HOST } from "./paths";

const USER_AGENT = "DiodeCatalogueImporter/1.0 (product catalogue import, read only)";
/** One request every 1.5 seconds, under the agreed ceiling of two a second. */
const GAP_MS = 1500;
const MAX_ATTEMPTS = 6;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let lastRequest = 0;

export class BlockedError extends Error {}

async function request(url: string): Promise<string> {
  for (let attempt = 1; ; attempt += 1) {
    await sleep(Math.max(0, lastRequest + GAP_MS - Date.now()));
    lastRequest = Date.now();
    const response = await fetch(url, { headers: { "user-agent": USER_AGENT } }).catch((error: Error) => error);
    if (response instanceof Response && response.ok) return response.text();

    const status = response instanceof Response ? response.status : response.message;
    const retryable = !(response instanceof Response) || response.status === 429 || response.status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) throw new BlockedError(`${status} from ${url} after ${attempt} attempts`);
    const asked = response instanceof Response ? Number(response.headers.get("retry-after")) * 1000 : 0;
    const wait = Math.max(asked || 0, 2000 * 2 ** attempt);
    console.log(`  ${status}, waiting ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
}

/** Reads `file` from data/x7-raw, or fetches it once and keeps it there. */
export async function cached(path: string, file: string): Promise<string> {
  const target = join(rawDir, file);
  if (existsSync(target)) return readFile(target, "utf8");
  const body = await request(path.startsWith("http") ? path : SOURCE_HOST + path);
  await mkdir(dirname(target), { recursive: true });
  // Written aside first, so an interrupted run never leaves half a file.
  await writeFile(`${target}.part`, body);
  await rename(`${target}.part`, target);
  console.log(`  saved ${file}`);
  return body;
}
