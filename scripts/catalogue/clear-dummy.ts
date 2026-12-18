/** Deletes placeholder products (source = seed_dummy) and nothing else. Needs --yes. */
import { parseArgs } from "node:util";
import { supabaseStore } from "./lib/store";

const { values: args } = parseArgs({ options: { yes: { type: "boolean", default: false } } });

async function main() {
  const store = supabaseStore();
  if (!store) throw new Error("No keys. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local.");
  const dummies = (await store.listProducts()).filter((product) => product.source === "seed_dummy");
  if (!args.yes) {
    console.log(`${dummies.length} placeholder products on ${store.name} would be deleted. Run again with -- --yes to delete them.`);
    return;
  }
  console.log(`Deleted ${await store.clearDummies()} placeholder products.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
