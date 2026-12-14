import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: "/emex1", destination: "/demos/emex1/index.html" },
      { source: "/emex2", destination: "/demos/emex/index.html" },
    ];
  },
  async redirects() {
    return [
      { source: "/demos/emex/index.html", destination: "/emex2", permanent: true },
      { source: "/logistics", destination: "/emex1", permanent: false },
    ];
  },
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default withPayload(nextConfig);
