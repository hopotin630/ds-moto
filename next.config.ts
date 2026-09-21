import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow manufacturer / CDN image URLs pasted in admin
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
