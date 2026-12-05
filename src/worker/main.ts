import { setTimeout as sleep } from "node:timers/promises";
import { getDb } from "../db/client";
import { handlers } from "./handlers";
import { runOnce } from "./queue";

const { db, close } = getDb();
const stop = new AbortController();
process.on("SIGINT", () => stop.abort());
process.on("SIGTERM", () => stop.abort());

console.log("Worker started. Press Ctrl+C to stop.");
while (!stop.signal.aborted) {
  try {
    if (await runOnce(db, handlers)) continue;
  } catch (error) {
    console.error("Cannot reach the database. Is it running? Try `pnpm db:up`.", error);
  }
  await sleep(1000, undefined, { signal: stop.signal }).catch(() => {});
}
await close();
console.log("Worker stopped.");
