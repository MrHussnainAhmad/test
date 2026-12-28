import "server-only";
import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB_NAME = "nsct2027";

declare global {
  // eslint-disable-next-line no-var
  var _nsctMongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _nsctMongoUri: string | undefined;
}

export function getMongoUri(): string | undefined {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return undefined;
  // Ignore obvious unreplaced placeholder strings
  if (uri.includes("<db_password>") || uri.includes("<password>")) {
    return undefined;
  }
  return uri;
}

export function getDatabaseName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || DEFAULT_DB_NAME;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getMongoUri());
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and set your MongoDB Atlas connection string."
    );
  }

  // Reuse cached promise unless URI changed (e.g., during tests or env reload)
  if (!globalThis._nsctMongoClientPromise || globalThis._nsctMongoUri !== uri) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000,
    });
    globalThis._nsctMongoUri = uri;
    globalThis._nsctMongoClientPromise = client.connect().catch((err) => {
      // Clear cached promise on failure so future calls can retry
      globalThis._nsctMongoClientPromise = undefined;
      globalThis._nsctMongoUri = undefined;
      throw err;
    });
  }

  return globalThis._nsctMongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(getDatabaseName());
}
