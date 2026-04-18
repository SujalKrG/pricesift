import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["10.0.0.7", "localhost", "127.0.0.1"],
};

export default nextConfig;
