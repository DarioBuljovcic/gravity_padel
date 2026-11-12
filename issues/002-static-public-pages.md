# 002 — Make public pages static (language via internal routing, URLs unchanged)

**Status:** implemented (manual login/session/switcher testing still pending)
**Found:** 2026-11-12
**Parent:** [001 — Slow first load](./001-slow-first-load.md), step 3

## Problem

Every route is still dynamic (`ƒ` in `pnpm build`) because the root layout (`app/layout.tsx`) reads the
`NEXT_LOCALE` cookie through `getLocale()` in `lib/i18n.ts`. So every visit runs a Vercel function, and after
idle periods that means a cold start (~1s). Issue 001 already added streaming and data caching, which brought
warm renders down to ~15 ms, but the cold start remains.

## Approach

Use next-intl's `localePrefix: 'never'`:

- The proxy reads the `NEXT_LOCALE` cookie and **internally rewrites** `/blog` → `/sr/blog` (or `/en`, `/hu`).
- Pages live under `app/[locale]/` and are **pre-built per locale** with `generateStaticParams`.
- **Visible URLs do not change** (`/`, `/blog`, `/galerija`, `/rezervacija`, …), so there's no SEO or link migration.

Rejected alternatives:
- **Language in the URL** (`/sr`, `/en`, `/hu`): changes every public URL.
- **`cacheComponents` + Suspense:** almost everything (including `<html lang>`) depends on the language,
  so the cached static shell would be nearly empty.

## Tasks

### 1. Routing config
- [ ] Add `i18n/routing.ts`: `defineRouting({ locales: ['sr', 'en', 'hu'], defaultLocale: 'sr', localePrefix: 'never' })`.
      Keep the cookie name `NEXT_LOCALE` so existing visitors keep their language.
- [ ] Update `i18n/request.ts` to use `requestLocale` (validated against `routing.locales`) instead of reading the cookie.

### 2. Move pages under `app/[locale]/`
- [ ] Move `app/layout.tsx` → `app/[locale]/layout.tsx`, and move every page folder: `page.tsx`, `account`, `admin`, `blog`,
      `galerija`, `login`, `signup`, `forgot-password`, `reset-password`, `rezervacija`.
- [ ] Keep route handlers **outside**: `app/api/**`, `app/auth/callback`, `app/auth/confirm`. Make sure the proxy
      matcher does not rewrite them.
- [ ] Keep `app/robots.ts` and `app/favicon.ico` at the root.
- [ ] Fix the `@/app/...` imports that break after the move:
  - `app/admin/rezervacije/nova/page.tsx` → `@/app/rezervacija/BookingWizard`
  - `app/api/admin/statistics/reservations/route.ts` → `@/app/admin/statistika/lib`
  - `app/api/admin/statistics/reservations/export/route.ts` → `@/app/admin/statistika/lib`, `.../export-reservation-statistics`
- [ ] Relative imports inside moved folders stay valid (they move together).

### 3. Layout and pages
- [ ] `app/[locale]/layout.tsx`: read `locale` from `params`, call `notFound()` for unknown locales,
      call `setRequestLocale(locale)`, and export `generateStaticParams()` → `routing.locales.map(locale => ({ locale }))`.
- [ ] Add `setRequestLocale(locale)` to every **public** page that should be static: `/`, `/blog`, `/blog/[slug]`, `/galerija`.
- [ ] `/blog/[slug]`: `generateStaticParams` must return every locale × slug combination.
- [ ] Remove the `revalidate` exports in `blog/page.tsx` and `galerija/page.tsx` (they are leftovers; data freshness
      comes from the `blogs` / `gallery` cache tags added in 001). Make sure admin mutations also revalidate the static pages
      (`revalidatePath` with the `[locale]` route pattern, or `updateTag` alone if the build shows the pages pick it up).

### 4. Translations in server components
- [ ] Switch the components that use `getTranslations` from `@/lib/i18n` to `getTranslations` from `next-intl/server`:
      `components/Hero.tsx`, `components/About.tsx`, `components/BookingCta.tsx`, `components/Gallery.tsx`,
      `components/LatestBlogs.tsx`, `app/account/page.tsx`, `app/rezervacija/page.tsx`.
- [ ] Delete `lib/i18n.ts` (or what's left of it) once nothing imports it.
- [ ] Client components using `useTranslations` / `useLocale` need no changes.

### 5. Proxy (highest risk)
- [ ] `proxy.ts`: run next-intl's `createMiddleware(routing)` **and** the Supabase session refresh
      (`lib/supabase/middleware.ts`, `getClaims()`).
- [ ] Copy the Supabase cookies (refreshed session) onto the response next-intl returns (rewrite/redirect),
      otherwise logged-in users get logged out or refresh their tokens on every request.
- [ ] Keep the matcher excluding `_next`, static files, `api`, `auth/callback` and `auth/confirm`.

### 6. Language switcher
- [ ] `components/LanguageSwitcher.tsx`: replace the manual `document.cookie` + `router.refresh()` with next-intl's
      navigation helpers (`createNavigation(routing)` → `router.replace(pathname, { locale })`), which set the cookie.

## Risks / things to test
- Login, logout, Google sign-in, password reset, email confirm (`/auth/callback`, `/auth/confirm`).
- Session refresh after the access token expires (cookies written by the proxy).
- Language switch on every page, and that the choice persists after reload.
- Admin: creating/editing/deleting a blog post or gallery image shows up on `/`, `/blog`, `/galerija`.
- If a public page reads `cookies()`/`headers()` anywhere in its tree, it silently goes back to `ƒ`; check the build output.
- `/blog/does-not-exist` still returns 404.

## Caveat
The proxy still runs on every request (Node runtime in Next 16). It no longer calls Supabase over the network for most requests (`getClaims()`),
but it can have a small cold start of its own. The page itself comes from the Vercel cache.

## Size
~25–30 files, mostly moves and 1–3 line edits. About half a day including testing.

## How to verify
- `pnpm check` passes.
- `pnpm build`: `/[locale]`, `/[locale]/blog`, `/[locale]/blog/[slug]`, `/[locale]/galerija` show as `●` (SSG), not `ƒ`.
- Visible URLs unchanged: `curl -sI https://www.padelgravity024.rs/blog` → 200, no redirect to `/sr/blog`.
- `curl -sI https://www.padelgravity024.rs/` → `x-vercel-cache: HIT`.
- Lighthouse observed first paint < 800 ms (was 1,812 ms).
