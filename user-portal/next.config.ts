import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable WASM support for Noir.js / Barretenberg
  // Using both webpack and turbopack configs for compatibility
  webpack: (config) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    return config;
  },
  // Empty turbopack config to signal Next.js we're aware of both bundlers
  turbopack: {},
};

export default nextConfig;
