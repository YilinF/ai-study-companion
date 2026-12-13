import { readdir, readFile } from "node:fs/promises";
import { getDb } from "../src/db/client";
import { ingestChat } from "../src/ingest/chat";
import { currentWorkspaceId } from "../src/lib/workspace";

const { db, close } = getDb();
try {
  for (const file of (await readdir("fixtures")).filter((f) => f.endsWith(".json")).sort()) {
    const chat = JSON.parse(await readFile(`fixtures/${file}`, "utf8"));
    console.log(`${file}: ${(await ingestChat(db, currentWorkspaceId(), chat)).status}`);
  }
} finally {
  await close();
}
