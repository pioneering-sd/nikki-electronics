import type { Instrumentation } from "next";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

/** Sentry is loaded only when NEXT_PUBLIC_SENTRY_DSN is set. */
export async function register() {
  if (!dsn || process.env.NEXT_RUNTIME !== "nodejs") return;
  const { init } = await import("@sentry/nextjs");
  init({ dsn, tracesSampleRate: 0.1 });
}

export const onRequestError: Instrumentation.onRequestError = async (...details) => {
  if (!dsn) return;
  const { captureRequestError } = await import("@sentry/nextjs");
  captureRequestError(...details);
};
