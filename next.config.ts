import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",

  experimental: {
    cpus: 1,
  },

  outputFileTracingIncludes: {
    "/*": [
      "./src/generated/prisma/**/*",
      "./node_modules/@prisma/adapter-pg/**/*",
      "./node_modules/@prisma/driver-adapter-utils/**/*",
      "./node_modules/@prisma/client-runtime-utils/**/*",
      "./node_modules/pg/**/*",
      "./node_modules/pg-*/*",
      "./node_modules/postgres-*/*",
      "./node_modules/pgpass/**/*",
    ],
  },

  // Prisma's CLI, Studio, dev server and engines are build-time tooling only.
  // Keeping them out of the server function holds it under the 250 MB limit.
  outputFileTracingExcludes: {
    "/*": [
      "./node_modules/@prisma/studio-core/**/*",
      "./node_modules/@prisma/dev/**/*",
      "./node_modules/@prisma/engines/**/*",
      "./node_modules/@prisma/fetch-engine/**/*",
      "./node_modules/@prisma/streams-local/**/*",
      "./node_modules/prisma/**/*",
      "./node_modules/typescript/**/*",
      "./node_modules/@prisma/client/runtime/*mysql*",
      "./node_modules/@prisma/client/runtime/*sqlite*",
      "./node_modules/@prisma/client/runtime/*sqlserver*",
      "./node_modules/@prisma/client/runtime/*cockroachdb*",
    ],
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
