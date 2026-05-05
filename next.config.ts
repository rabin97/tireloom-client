import type { NextConfig } from "next";

const nextConfig: NextConfig = {
   async rewrites() {
    const api_url =
      process.env.NODE_ENV === 'production' ? process.env.API_URL : process.env.DEV_API_URL;
    return [
      {
        source: '/api/v1/:path*',
        destination: `${api_url}/api/v1/:path*`,
      },
    ];
  },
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
      }
    ],
  },
};

export default nextConfig;
