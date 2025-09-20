import { seedDatabase } from "./seed";

async function runSeed() {
  try {
    await seedDatabase();
    console.log("Seed completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

runSeed();