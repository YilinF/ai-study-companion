import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../lib/env";
import * as schema from "./schema";

export function createDb(url: string) {
  const sql = postgres(url, { max: 5, onnotice: () => {} });
  return { db: drizzle(sql, { schema }), close: () => sql.end() };
}

export type Db = ReturnType<typeof createDb>["db"];

// Reused across Next.js hot reloads so connections don't pile up.
const globalForDb = globalThis as unknown as { studyDb?: ReturnType<typeof createDb> };

export function getDb() {
  globalForDb.studyDb ??= createDb(env.databaseUrl);
  return globalForDb.studyDb;
}
