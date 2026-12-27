import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/assets/:bucket(thumbnails|user-assets)/:path*',
        destination: `${process.env.NEXT_PUBLIC_INTERNAL_ASSETS_URL}/:bucket/:path*`,
      },
    ];
  }
};

export default nextConfig;
