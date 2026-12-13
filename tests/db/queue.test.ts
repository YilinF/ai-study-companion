// Runs against a separate database, so it never touches your data. Needs `pnpm db:up`.
import { eq, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "@/db/client";
import { chats, jobs } from "@/db/schema";
import { ingestChat } from "@/ingest/chat";
import { env } from "@/lib/env";
import { LOCAL_WORKSPACE_ID as workspaceId } from "@/lib/workspace";
import { claim, complete, enqueue, PermanentError, retry, runOnce } from "@/worker/queue";

const url = new URL(env.databaseUrl);
url.pathname = "/study_test";
let handle: ReturnType<typeof createDb>;

beforeAll(async () => {
  const admin = postgres(env.databaseUrl, { max: 1, onnotice: () => {} });
  await admin.unsafe("drop database if exists study_test with (force)");
  await admin.unsafe("create database study_test");
  await admin.end();
  handle = createDb(url.toString());
  await migrate(handle.db, { migrationsFolder: "./drizzle" });
});
afterAll(() => handle?.close());
beforeEach(async () => {
  await handle.db.delete(jobs);
});

const add = (kind: string) => enqueue(handle.db, { workspaceId, kind, dedupeKey: kind });
const only = async () => (await handle.db.select().from(jobs))[0]!;
const expireLease = () => handle.db.execute(sql`update jobs set lease_until = now() - interval '1 second'`);

describe("job queue", () => {
  it("queues the same work once", async () => {
    expect(await add("ping")).toBe(true);
    expect(await add("ping")).toBe(false);
  });

  it("completes a job", async () => {
    await add("ping");
    expect(await runOnce(handle.db, { ping: async () => {} })).toBe(true);
    expect((await only()).status).toBe("done");
    expect(await runOnce(handle.db, {})).toBe(false);
  });

  it("tries three times, then shows the error, and can be retried by hand", async () => {
    await add("boom");
    const handlers = {
      boom: async () => {
        throw new Error("nope");
      },
    };
    while (await runOnce(handle.db, handlers));
    expect(await only()).toMatchObject({ status: "failed", attempts: 3, error: "nope" });
    expect(await retry(handle.db, (await only()).id)).toBe(true);
    expect((await only()).status).toBe("queued");
  });

  it("does not retry a permanent error", async () => {
    await add("refused");
    await runOnce(handle.db, {
      refused: async () => {
        throw new PermanentError("declined");
      },
    });
    expect(await only()).toMatchObject({ status: "failed", attempts: 1 });
  });

  it("reclaims a job from a dead worker and ignores the late result", async () => {
    await add("ping");
    const first = (await claim(handle.db))!;
    expect(await claim(handle.db)).toBeNull();
    await expireLease();
    const second = (await claim(handle.db))!;
    expect(second.id).toBe(first.id);
    expect(await complete(handle.db, first)).toBe(false);
    expect(await complete(handle.db, second)).toBe(true);
  });

  it("gives up on a job that keeps killing its worker", async () => {
    await add("ping");
    for (let i = 0; i < 3; i++) {
      await claim(handle.db);
      await expireLease();
    }
    expect(await claim(handle.db)).toBeNull();
    expect((await only()).status).toBe("failed");
  });
});

describe("ingest", () => {
  it("adds a chat once", async () => {
    const chat = {
      platform: "seed",
      externalId: "a",
      title: "A",
      startedAt: null,
      messages: [{ role: "user", text: "hi" }],
    };
    expect(await ingestChat(handle.db, workspaceId, chat)).toMatchObject({ status: "added" });
    expect(await ingestChat(handle.db, workspaceId, chat)).toMatchObject({ status: "unchanged" });
    expect(await handle.db.select().from(chats).where(eq(chats.externalId, "a"))).toHaveLength(1);
  });
});
