import "server-only";

/** Cloudflare Turnstile. Passes when no site key is set, and fails when the check cannot be made. */
export async function passesTurnstile(form: FormData): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const token = form.get("cf-turnstile-response");
  if (!secret) console.error("NEXT_PUBLIC_TURNSTILE_SITE_KEY is set but TURNSTILE_SECRET_KEY is not. Forms are refused.");
  if (!secret || typeof token !== "string" || !token) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: token }), cache: "no-store" });
    return ((await response.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}
