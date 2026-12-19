const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

/** Errors only: no session recording and no personal details. */
if (dsn) {
  import("@sentry/nextjs").then(({ init }) => init({ dsn, tracesSampleRate: 0 }));
}
