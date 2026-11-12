# 001 — Slow first load of the website (2–5s before anything shows)

**Status:** open
**Found:** 2026-11-12

## Problem

When opening https://www.padelgravity024.rs/ the screen stays black for ~2–5s.

Measured (Lighthouse, desktop, 2026-11-12):

| Step | Time |
|---|---|
| Server starts responding | ~30 ms |
| **HTML document finished downloading** | **1,623 ms** |
| CSS / fonts / JS start loading | ~1,666 ms |
| First paint + largest paint (hero heading) | 1,812 ms |
| Hero background image arrives | ~1,900 ms |

`curl` to the live site: warm requests 0.27–0.87s to first byte, after a few minutes idle **1.14s**.

The hero image is **not** the cause; it loads after the page is already painted. JavaScript is also fine (≈0 ms blocking time).

## Root cause

1. **Every page is rendered per request, never cached.** `app/layout.tsx` reads the `NEXT_LOCALE` cookie
   (`getLocale()` in `lib/i18n.ts`), which makes every route dynamic (`ƒ` in `pnpm build`).
   Live response: `cache-control: private, no-store`, `x-vercel-cache: MISS`.
2. **No `<Suspense>` boundaries on the homepage.** `app/page.tsx` renders `Hero`, `About`, `BookingCTA`,
   `LatestBlogs`, `Gallery` (all async). Nothing, not even `<head>`, is sent until all of them finish,
   including the Supabase queries `getLatestBlogs` and `getGalleryImages`.
3. **Cold starts on Vercel.** Low traffic means the function is often idle, which adds ~1s.
4. Minor: `proxy.ts` calls `supabase.auth.getUser()` on every request (an extra network round trip for logged-in users).

Hosting/region is fine: Vercel `fra1` (Frankfurt), close to Supabase.

## Plan

### Step 1: Stream the page (quick win, low risk)
- [x] Wrap `LatestBlogs` and `Gallery` in `<Suspense>` with a lightweight fallback in `app/page.tsx`.
- [x] Check the hero/navbar paint before the DB queries finish (Network tab → HTML should arrive in chunks).

**Expected:** first paint no longer waits for Supabase.

### Step 2: Cache the data (low risk)
- [x] Cache `getLatestBlogs` / `getGalleryImages` (Next 16 caching for the installed version) and revalidate
      from the existing admin actions in `lib/actions/blog.actions.ts` and `lib/actions/gallery.actions.ts`.

**Expected:** no Supabase round trip per visit.

### Step 3: Make public pages static (the real fix, bigger change)
> Moved to [002 — Make public pages static](./002-static-public-pages.md) (chosen approach: next-intl `localePrefix: 'never'`).

Pick one:
- [ ] **A.** Move the language into the URL (`/sr`, `/en`, `/hu`) so the layout no longer reads cookies, and `/`, `/blog` and `/galerija` can be pre-built.
- [ ] **B.** Enable `cacheComponents` (Next 16) and keep the cookie-dependent parts inside `<Suspense>` so the static shell is cached.

**Expected:** homepage served from the Vercel cache in ~50 ms, with no cold start for visitors.

### Step 4: Auth check in the proxy
- [x] Replace `getUser()` with `getClaims()` in `lib/supabase/middleware.ts` (keep the session refresh), then measure before and after.

### Step 5: Images (bandwidth, not first paint)
- [x] Add `sizes` to the `fill` images in `components/About.tsx`, `components/LatestBlogs.tsx` and `components/Gallery.tsx`
      (they currently download 2048px versions for ~450px tiles; Lighthouse estimates 363 KiB saved).
- [x] Drop the unused font (`Inter` vs `Geist` in `app/layout.tsx`). Geist was the unused one: the `@theme inline` block resolves `--font-sans` to Inter.

### Side findings (not speed related)
- [x] Social icon links have no accessible label (`aria-label`): `components/Icons`.
- [ ] Small `text-padel-blue` text fails contrast (3.3:1) on dark backgrounds.
- [x] `robots.txt` returns 404.

## Progress (2026-11-12)
Done: steps 1, 2, 4, 5, plus the aria-labels and `robots.txt`.
Local `next start`: cold homepage TTFB 99 ms / done at 665 ms (DB sections stream in after the shell);
warm requests 13–19 ms (cached data, no Supabase round trip). `/blog`, `/galerija`, `/blog/[slug]`: 7–13 ms warm.
Still open: step 3 (routes are still `ƒ`, so Vercel cold starts remain), contrast.

## How to verify
- `pnpm build`: `/`, `/blog` and `/galerija` should no longer show `ƒ` (after step 3).
- `curl -sI https://www.padelgravity024.rs/`: expect `x-vercel-cache: HIT`.
- Lighthouse: check the **observed** first paint (`metrics → observedFirstContentfulPaint`), not just the score.
  Target < 800 ms (currently 1,812 ms).
