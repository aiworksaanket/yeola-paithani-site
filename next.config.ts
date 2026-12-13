import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // AVIF at 60 still looks clean on fabric. The home hero uses 50 (no visible difference, a third
    // lighter) because it is the first thing a phone has to download.
    qualities: [50, 60],
    localPatterns: [{ pathname: "/images/**", search: "" }],
    // Portrait 4:5 photos up to full width on a large desktop.
    deviceSizes: [360, 414, 640, 768, 1080, 1280, 1600, 1920],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
