import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;
/** Point BASE_URL at a running copy to test that one instead of building. Forms send real rows there. */
const baseURL = process.env.BASE_URL || `http://localhost:${PORT}`;

/** Empty values beat .env.local, so the tests run on sample data and never write to a real database. */
const offline = {
  DATA_SOURCE: "mock", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SECRET_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "", NEXT_PUBLIC_TURNSTILE_SITE_KEY: "", NEXT_PUBLIC_SENTRY_DSN: "",
  // Not a real property. The tests block the request and only check that it is made.
  NEXT_PUBLIC_GA_ID: "G-TEST000000", NEXT_PUBLIC_META_PIXEL_ID: "",
};

export default defineConfig({
  testDir: "tests",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  // CHROMIUM_PATH uses a browser that is already installed.
  use: { baseURL, trace: "retain-on-failure", launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: `npx next build && npx next start -p ${PORT}`, url: `${baseURL}/api/health`, timeout: 300_000, reuseExistingServer: false, env: offline,
  },
});
