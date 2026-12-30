import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Phase 1: keep the data model predictable. This app is almost entirely
  // per-user dynamic data, so we render protected pages dynamically and use
  // route-level loading.tsx for skeletons instead of Next 16 Cache Components.
  // Revisit cacheComponents once the core experience is stable.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
