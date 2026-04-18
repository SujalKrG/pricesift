import "dotenv/config";
import { getDbClient } from "../client.js";

const dbClient = getDbClient();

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
