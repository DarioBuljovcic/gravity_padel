import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import type { Database } from "./database.types";
import { supabaseFetch } from "./fetch";

export async function updateSession(request: NextRequest) {
  const refreshedCookies: { name: string; value: string; options?: CookieOptions }[] = [];

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: { fetch: supabaseFetch },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            refreshedCookies.push({ name, value, options });
          });
        },
      },
    },
  );

  // Refreshes an expired session (and writes the new cookies via setAll).
  // Unlike getUser(), getClaims() verifies the JWT locally when the project uses
  // asymmetric signing keys, so most requests skip a round trip to Supabase Auth.
  // Pages that authorize still call getUser()/requireAdmin() themselves.
  await supabase.auth.getClaims();
  // The caller copies refreshedCookies onto whatever response it returns.
  return { refreshedCookies };
}
