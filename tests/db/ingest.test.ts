// Runs against its own database, so it never touches your data. Needs `pnpm db:up`.
import { readFileSync } from "node:fs";
import { asc, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "@/db/client";
import { chats, messages } from "@/db/schema";
import { listChats } from "@/ingest/list";
import { ingestExport } from "@/ingest/upload";
import { env } from "@/lib/env";
import { LOCAL_WORKSPACE_ID as workspaceId } from "@/lib/workspace";

const url = new URL(env.databaseUrl);
url.pathname = "/study_test_ingest";
let handle: ReturnType<typeof createDb>;

beforeAll(async () => {
  const admin = postgres(env.databaseUrl, { max: 1, onnotice: () => {} });
  await admin.unsafe("drop database if exists study_test_ingest with (force)");
  await admin.unsafe("create database study_test_ingest");
  await admin.end();
  handle = createDb(url.toString());
  await migrate(handle.db, { migrationsFolder: "./drizzle" });
});
afterAll(() => handle?.close());
beforeEach(async () => {
  await handle.db.delete(chats);
});

const fixture = (name: string) => readFileSync(`fixtures/chatgpt/${name}.json`, "utf8");
const upload = (json: string) => ingestExport(handle.db, workspaceId, json);
const voice = async () => {
  const [chat] = await handle.db.select().from(chats).where(eq(chats.externalId, "fx-voice"));
  return handle.db.select().from(messages).where(eq(messages.chatId, chat!.id)).orderBy(asc(messages.position));
};

describe("upload", () => {
  it("adds nothing the second time", async () => {
    expect(await upload(fixture("conversations"))).toMatchObject({ added: 5, unreadable: 1, newMessages: 8 });
    expect(await upload(fixture("conversations"))).toMatchObject({ added: 0, updated: 0, unchanged: 5, newMessages: 0 });
    expect(await listChats(handle.db, workspaceId)).toHaveLength(5);
  });

  it("adds only the new messages of a longer chat", async () => {
    await upload(fixture("conversations"));
    const before = await voice();
    expect(await upload(fixture("continued"))).toMatchObject({ updated: 1, newMessages: 2 });
    const after = await voice();
    expect(after).toHaveLength(4);
    expect(after.slice(0, 2)).toEqual(before);
  });

  it("keeps the longer chat when an older export is uploaded", async () => {
    await upload(fixture("continued"));
    expect(await upload(fixture("conversations"))).toMatchObject({ added: 4, unchanged: 1 });
    expect(await voice()).toHaveLength(4);
  });

  it("counts everything from an edited message on as new", async () => {
    await upload(fixture("continued"));
    const edited = JSON.parse(fixture("continued"));
    const node = edited[0].mapping["vo-2"].message;
    node.content.parts = ["What would a stack give instead?"];
    node.create_time += 1000;
    expect(await upload(JSON.stringify(edited))).toMatchObject({ updated: 1, newMessages: 2 });
    expect((await voice()).map((m) => m.text)[2]).toBe("What would a stack give instead?");
  });
});
