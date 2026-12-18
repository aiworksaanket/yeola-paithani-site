import type { NextConfig } from "next";

// Saree photos added in /admin live in Supabase Storage; the image service may fetch them from there.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return "";
  }
})();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // AVIF at 60 still looks clean on fabric. The home hero uses 50 (no visible difference, a third
    // lighter) because it is the first thing a phone has to download.
    qualities: [50, 60],
    localPatterns: [{ pathname: "/images/**", search: "" }],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/saree-photos/**" }]
      : [],
    // Portrait 4:5 photos up to full width on a large desktop.
    deviceSizes: [360, 414, 640, 768, 1080, 1280, 1600, 1920],
  },
  // Other sites can't show these pages in a frame (so nobody can trick an owner into tapping the panel).
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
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
