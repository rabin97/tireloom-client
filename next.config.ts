import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "tireloom-dev.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "tierloom-production.s3.ap-south-1.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
