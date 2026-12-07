import type { Db, MongoClient } from "mongodb";

export const MONGO_COLLECTIONS = {
  ADMIN_STATE: "admin_state",
  SEVA_BOOKINGS: "seva_bookings",
  DONATIONS: "donations",
  DEVOTEES: "devotees",
  UTSAVS: "utsavs",
  CUSTOM_PAGES: "custom_pages",
  MEDIA_ITEMS: "media_items",
  TRUSTEES: "trustees",
  ROLES: "roles",
  ADMIN_USERS: "admin_users",
  SETTINGS: "settings",
} as const;

interface GlobalMongoCache {
  client?: MongoClient;
  clientPromise?: Promise<MongoClient>;
}

const globalForMongo = globalThis as typeof globalThis & {
  __swamiMathMongo?: GlobalMongoCache;
};

export function getMongoUri(): string {
  return (process.env.MONGODB_URI || "").trim();
}

export function getMongoDbName(): string {
  return (process.env.MONGODB_DB || "swami_math").trim() || "swami_math";
}

export function isMongoConfigured(): boolean {
  return getMongoUri().length > 0;
}

export async function getMongoClient(): Promise<MongoClient | null> {
  const uri = getMongoUri();
  if (!uri) return null;

  if (!globalForMongo.__swamiMathMongo) {
    globalForMongo.__swamiMathMongo = {};
  }

  if (!globalForMongo.__swamiMathMongo.clientPromise) {
    const mod = await import(/* @vite-ignore */ "mongodb");
    const client = new mod.MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    globalForMongo.__swamiMathMongo.client = client;
    globalForMongo.__swamiMathMongo.clientPromise = client.connect();
  }

  return globalForMongo.__swamiMathMongo.clientPromise;
}

export async function getMongoDb(): Promise<Db | null> {
  const client = await getMongoClient();
  if (!client) return null;
  return client.db(getMongoDbName());
}

export async function pingMongo(): Promise<{ configured: boolean; connected: boolean; error?: string }> {
  if (!isMongoConfigured()) {
    return { configured: false, connected: false };
  }
  try {
    const db = await getMongoDb();
    if (!db) return { configured: true, connected: false, error: "Client unavailable" };
    await db.command({ ping: 1 });
    return { configured: true, connected: true };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      error: err instanceof Error ? err.message : "MongoDB ping failed",
    };
  }
}
