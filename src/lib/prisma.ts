import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaSchemaVersion: string | undefined;
};

const prismaSchemaVersion = "20261206193000";

// During `next build` the route modules are imported to
// collect page data, and DATABASE_URL may not be present in the build
// environment. Never throw at import time; queries fail at request time instead.
const databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL || "";

if (!databaseUrl && process.env.NEXT_PHASE !== "phase-production-build") {
  console.warn("DATABASE_URL is not set; database queries will fail.");
}

export const prisma =
  (globalForPrisma.prismaSchemaVersion === prismaSchemaVersion
    ? globalForPrisma.prisma
    : undefined) ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: databaseUrl.replace(
        /([?&])sslmode=(?:prefer|require|verify-ca)(?=(&|$))/i,
        "$1sslmode=verify-full",
      ),
    }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaSchemaVersion = prismaSchemaVersion;
}
