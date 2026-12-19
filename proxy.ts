import { NextResponse, type NextRequest } from "next/server";

/**
 * Notes the visitor's country once, so the page can offer their currency. It
 * changes no price and no page, so catalogue pages stay static. `GEO_COOKIE` in
 * components/currency/country-suggestion.tsx reads it.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const country = request.headers.get("x-vercel-ip-country");
  if (country && /^[A-Z]{2}$/.test(country)) {
    response.cookies.set("diode-geo", country, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  }
  return response;
}

export const config = {
  matcher: [{
    source: "/((?!api|_next|feeds|.*\\..*|.*opengraph-image).*)",
    missing: [{ type: "cookie", key: "diode-geo" }, { type: "header", key: "next-router-prefetch" }],
  }],
};
