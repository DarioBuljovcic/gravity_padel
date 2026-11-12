import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['sr', 'en', 'hu'],
  defaultLocale: 'sr',
  // URLs stay unprefixed; the proxy rewrites internally based on the NEXT_LOCALE cookie.
  localePrefix: 'never',
  localeCookie: { name: 'NEXT_LOCALE', maxAge: 60 * 60 * 24 * 365 },
});
