import "dotenv/config";
import { dbClient } from "../client.js";

async function seed() {
  await dbClient.user.upsert({
    where: { email: "admin@pricesift.local" },
    update: {},
    create: {
      email: "admin@pricesift.local",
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