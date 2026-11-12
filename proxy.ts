import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/middleware";

const handleI18nRouting = createIntlMiddleware(routing);

// Language comes from the NEXT_LOCALE cookie only (default: sr), as before the
// move; ignoring Accept-Language keeps first-time visitors on the default.
function withoutBrowserLanguage(request: NextRequest) {
  if (request.cookies.has("NEXT_LOCALE")) return request;
  const headers = new Headers(request.headers);
  headers.delete("accept-language");
  return new NextRequest(request, { headers });
}

export async function proxy(request: NextRequest) {
  // Refresh the Supabase session first; it updates request.cookies in place.
  const { refreshedCookies } = await updateSession(request);

  // Rewrites /blog -> /<locale>/blog based on the NEXT_LOCALE cookie.
  // Route handlers live outside [locale], so they must not be rewritten.
  const { pathname } = request.nextUrl;
  const isRouteHandler = pathname.startsWith("/api/") || pathname.startsWith("/auth/");
  let response = isRouteHandler ? NextResponse.next({ request }) : handleI18nRouting(withoutBrowserLanguage(request));

  if (refreshedCookies.length > 0) {
    // The refreshed session must reach both server components (request cookies)
    // and the browser (Set-Cookie). Rebuild the response so it forwards the
    // updated request, keeping next-intl's rewrite target and headers.
    const rewriteTarget = response.headers.get("x-middleware-rewrite");
    const forwarded = rewriteTarget
      ? NextResponse.rewrite(rewriteTarget, { request })
      : NextResponse.next({ request });

    response.headers.forEach((value, key) => {
      if (!key.startsWith("x-middleware-") && key !== "set-cookie") {
        forwarded.headers.append(key, value);
      }
    });
    response.cookies.getAll().forEach((cookie) => forwarded.cookies.set(cookie));
    // Redirects can't forward request headers, so keep the original response.
    if (response.status < 300 || response.status >= 400) response = forwarded;

    refreshedCookies.forEach(({ name, value, options }) =>
      response.cookies.set(name, value, options),
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt|woff2?)$).*)",
  ],
};
