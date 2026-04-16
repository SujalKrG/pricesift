import "dotenv/config";
import { dbClient } from "../client";

async function seed() {
  await dbClient.user.upsert({
    where: { email: "admin@pricesift.local" },
    update: { name: "Admin User" },
    create: {
      email: "admin@pricesift.local",
      name: "Admin User",
    },
  });
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await dbClient.$disconnect();
  });