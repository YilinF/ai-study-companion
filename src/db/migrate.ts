import { migrate } from "drizzle-orm/postgres-js/migrator";
import { getDb } from "./client";

const { db, close } = getDb();
try {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
} finally {
  await close();
}
