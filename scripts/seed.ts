import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { seedDatabase } from "../src/lib/seed-core";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || "nsct2027";

  if (!uri || uri.includes("<db_password>") || uri.includes("<password>")) {
    console.error(
      "ERROR: MONGODB_URI is missing or still contains placeholder password. Configure .env.local first."
    );
    process.exit(1);
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const db = client.db(dbName);
    const counts = await seedDatabase(db);
    console.log(
      `Seeded database '${dbName}' successfully: ${counts.subjects} subjects, ${counts.topics} topics, ${counts.videos} video records.`
    );
    console.log("Existing progress documents were preserved untouched.");
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
