import type { NextConfig } from "next";

// Static export for Cloudflare Pages: `npm run build` writes the site to `out/`.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
