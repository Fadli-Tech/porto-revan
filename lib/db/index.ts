import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __pgPool?: Pool;
};

function createPool(connectionString: string): Pool {
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return new Pool({
    connectionString,
    max: 10,
    ssl:
      !isLocal && !connectionString.includes("sslmode=disable")
        ? { rejectUnauthorized: false }
        : undefined,
  });
}

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  if (!globalForDb.__pgPool) {
    globalForDb.__pgPool = createPool(connectionString);
  }

  return drizzle(globalForDb.__pgPool, { schema });
}

export * from "./schema";
