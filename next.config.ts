import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML/CSS/JS to `out/`, hostable anywhere.
// Nothing here may need a server (no Server Actions, route handlers, proxy, redirects).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // `page.dev.tsx` routes (the 3D render studio) exist only under `next dev`.
  pageExtensions: process.env.NODE_ENV === "development" ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
};

export default nextConfig;
