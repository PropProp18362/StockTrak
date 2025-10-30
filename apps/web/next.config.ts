import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    typedRoutes: true
  },
  reactStrictMode: true,
  transpilePackages: ["@acme/ui", "@acme/design-tokens", "@acme/api-client"],
  eslint: {
    dirs: ["app", "components", "lib", "providers"]
  }
};

export default nextConfig;
