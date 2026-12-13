import { count, eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { chats, messages } from "../db/schema";

export function listChats(db: Db, workspaceId: string) {
  return db
    .select({
      id: chats.id,
      title: chats.title,
      startedAt: chats.startedAt,
      readError: chats.readError,
      selected: chats.selected,
      messageCount: count(messages.id),
    })
    .from(chats)
    .leftJoin(messages, eq(messages.chatId, chats.id))
    .where(eq(chats.workspaceId, workspaceId))
    .groupBy(chats.id)
    .orderBy(sql`${chats.startedAt} desc nulls last`, chats.title);
}

export type ListedChat = Awaited<ReturnType<typeof listChats>>[number];
