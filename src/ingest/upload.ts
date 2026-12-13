import type { Db } from "../db/client";
import { ingestChat } from "./chat";
import { ExportError, parseExport } from "./chatgpt";

export type UploadSummary = {
  added: number;
  updated: number;
  unchanged: number;
  unreadable: number;
  newMessages: number;
};

/** Reads the text of conversations.json and stores what is new in it. */
export async function ingestExport(db: Db, workspaceId: string, json: string): Promise<UploadSummary> {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new ExportError("This file is not valid JSON. If you downloaded a .zip, unzip it and choose conversations.json.");
  }
  const summary: UploadSummary = { added: 0, updated: 0, unchanged: 0, unreadable: 0, newMessages: 0 };
  for (const chat of parseExport(data)) {
    const { status, newMessages } = await ingestChat(db, workspaceId, chat);
    summary[status]++;
    summary.newMessages += newMessages;
    if ("readError" in chat) summary.unreadable++;
  }
  return summary;
}
