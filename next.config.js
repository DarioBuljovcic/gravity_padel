import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig = {
  turbopack: {
    // Parent folder also has a pnpm-lock.yaml, so Next otherwise treats
    // /Users/daril/Documents/Websites as the app root and fails to resolve deps.
    root: import.meta.dirname,
  },
  images: {
    minimumCacheTTL: 2678400,
    qualities: [60, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
