
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // The same code is deployed two ways:
  // - GitHub Pages (vukung.me/UtkarshShirbhate1311/) is served from a
  //   subpath, so its workflow sets NEXT_PUBLIC_BASE_PATH=/UtkarshShirbhate1311.
  // - Vercel and local development are served from the root, so the variable
  //   is left unset and no base path is applied.
  // lib/asset-path.ts reads the same variable for public/ assets.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
