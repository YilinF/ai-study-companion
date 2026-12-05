// Queues one job that succeeds and one that fails. Run `pnpm worker` to process them.
import { getDb } from "../src/db/client";
import { currentWorkspaceId } from "../src/lib/workspace";
import { enqueue } from "../src/worker/queue";

const { db, close } = getDb();
try {
  const stamp = Date.now();
  for (const kind of ["ping", "explode"]) {
    await enqueue(db, { workspaceId: currentWorkspaceId(), kind, dedupeKey: `demo-${kind}-${stamp}` });
    console.log(`Queued ${kind}`);
  }
} finally {
  await close();
}
