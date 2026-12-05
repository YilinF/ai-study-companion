import { createHash } from "node:crypto";
import { z } from "zod";
import type { Db } from "../db/client";
import { chats, messages } from "../db/schema";

/** The one shape every chat takes, wherever it came from (decision D9). */
export const normalizedChat = z.object({
  platform: z.enum(["chatgpt", "seed"]),
  externalId: z.string().min(1),
  title: z.string(),
  startedAt: z.iso.datetime().nullable(),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1) })).min(1),
});

export type NormalizedChat = z.infer<typeof normalizedChat>;

export function contentHash(chat: NormalizedChat): string {
  const content = chat.messages.map((m) => [m.role, m.text]);
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

/** Stores a chat once. The MVP imports one time, so a chat already stored is left as it is. */
export async function ingestChat(db: Db, workspaceId: string, input: unknown): Promise<"added" | "skipped"> {
  const chat = normalizedChat.parse(input);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(chats)
      .values({
        workspaceId,
        platform: chat.platform,
        externalId: chat.externalId,
        title: chat.title,
        startedAt: chat.startedAt ? new Date(chat.startedAt) : null,
        contentHash: contentHash(chat),
      })
      .onConflictDoNothing({ target: [chats.workspaceId, chats.platform, chats.externalId] })
      .returning({ id: chats.id });
    if (!row) return "skipped";
    await tx.insert(messages).values(chat.messages.map((m, position) => ({ chatId: row.id, position, ...m })));
    return "added";
  });
}
