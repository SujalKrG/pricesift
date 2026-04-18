import { createPrismaClient } from "@pricesift/db";

const globalForPrisma = globalThis as unknown as {
  webPrisma?: ReturnType<typeof createPrismaClient>;
};

const authDatabaseUrl = process.env.BETTER_AUTH_DATABASE_URL ?? process.env.DATABASE_URL;
if (!authDatabaseUrl) {
  throw new Error("Better Auth DB URL missing. Set BETTER_AUTH_DATABASE_URL (preferred) or DATABASE_URL in apps/web runtime env.");
}

export const prisma = globalForPrisma.webPrisma ?? createPrismaClient(authDatabaseUrl);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.webPrisma = prisma;
}
