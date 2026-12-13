import { createHash } from "node:crypto";
import { and, asc, eq, gte } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "../db/client";
import { chats, messages } from "../db/schema";

const identity = {
  platform: z.enum(["chatgpt", "seed"]),
  externalId: z.string().min(1),
  title: z.string(),
  startedAt: z.iso.datetime().nullable(),
};

/** The one shape every chat takes, wherever it came from (decision D9). */
export const normalizedChat = z.object({
  ...identity,
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    text: z.string().min(1),
    sentAt: z.iso.datetime().nullish(),
  })).min(1),
});

/** A chat that is in the export but has nothing we can read. It is still listed. */
export const unreadableChat = z.object({ ...identity, readError: z.string().min(1) });

export type NormalizedChat = z.infer<typeof normalizedChat>;
export type UnreadableChat = z.infer<typeof unreadableChat>;

export type IngestResult = { status: "added" | "updated" | "unchanged"; newMessages: number };

export function contentHash(chat: NormalizedChat): string {
  const content = chat.messages.map((m) => [m.role, m.text]);
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

const latest = (list: { sentAt?: Date | string | null }[]) =>
  Math.max(0, ...list.map((m) => (m.sentAt ? new Date(m.sentAt).getTime() : 0)));

/**
 * Stores a new chat, or brings a stored one up to date. Messages are compared one by one:
 * everything from the first difference on is replaced and counts as new. A shorter or older
 * version of a chat changes nothing.
 */
export async function ingestChat(db: Db, workspaceId: string, input: unknown): Promise<IngestResult> {
  const unreadable = unreadableChat.safeParse(input);
  const chat = unreadable.success ? { ...unreadable.data, messages: [] } : normalizedChat.parse(input);
  const readError = unreadable.success ? unreadable.data.readError : null;
  const rows = (chatId: string, from: number) =>
    chat.messages.slice(from).map((m, i) => ({
      chatId,
      position: from + i,
      role: m.role,
      text: m.text,
      sentAt: m.sentAt ? new Date(m.sentAt) : null,
    }));
  const hash = unreadable.success ? "" : contentHash(chat as NormalizedChat);

  return db.transaction(async (tx) => {
    const [added] = await tx
      .insert(chats)
      .values({
        workspaceId,
        platform: chat.platform,
        externalId: chat.externalId,
        title: chat.title,
        startedAt: chat.startedAt ? new Date(chat.startedAt) : null,
        contentHash: hash,
        readError,
      })
      .onConflictDoNothing({ target: [chats.workspaceId, chats.platform, chats.externalId] })
      .returning({ id: chats.id });
    if (added) {
      if (chat.messages.length) await tx.insert(messages).values(rows(added.id, 0));
      return { status: "added", newMessages: chat.messages.length };
    }

    const [stored] = await tx
      .select()
      .from(chats)
      .where(and(
        eq(chats.workspaceId, workspaceId),
        eq(chats.platform, chat.platform),
        eq(chats.externalId, chat.externalId),
      ))
      .for("update");
    // An unreadable version never overwrites what was read before.
    const unchanged: IngestResult = { status: "unchanged", newMessages: 0 };
    if (readError || stored!.contentHash === hash) return unchanged;

    const before = await tx.select().from(messages).where(eq(messages.chatId, stored!.id)).orderBy(asc(messages.position));
    let same = 0;
    while (same < before.length && same < chat.messages.length
      && before[same]!.role === chat.messages[same]!.role && before[same]!.text === chat.messages[same]!.text) same++;
    // Nothing past what we have, or an export from before the one already stored.
    if (same === chat.messages.length) return unchanged;
    if (same < before.length && latest(chat.messages) < latest(before)) return unchanged;

    await tx.delete(messages).where(and(eq(messages.chatId, stored!.id), gte(messages.position, same)));
    await tx.insert(messages).values(rows(stored!.id, same));
    await tx
      .update(chats)
      .set({ title: chat.title, contentHash: hash, readError: null })
      .where(eq(chats.id, stored!.id));
    return { status: "updated", newMessages: chat.messages.length - same };
  });
}
