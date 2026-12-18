/** Public address and key. Null until both are set. Older projects call the key "anon". */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const catalogueKeys = url && key ? { url, key } : null;
