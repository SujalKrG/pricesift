import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createPrismaClient(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

let dbClientSingleton: PrismaClient | undefined;

export function getDbClient() {
  if (!dbClientSingleton) {
    dbClientSingleton = createPrismaClient();
  }

  return dbClientSingleton;
}
