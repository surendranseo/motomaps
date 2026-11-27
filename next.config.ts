import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  trailingSlash: true,
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["better-sqlite3", "sharp"],
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/uploads/:path*", destination: "/api/uploads/:path*" },
      ],
    };
  },
};

export default nextConfig;
