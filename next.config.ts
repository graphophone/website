import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "rustfs",
        port: "9000",
        pathname: "/**"
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_INTERNAL_URL}/:path*`,
      },
      {
        source: '/assets/:path*',
        destination: `${process.env.NEXT_PUBLIC_INTERNAL_ASSETS_URL}/:path*`,
      },
    ];
  }
};

export default nextConfig;
