"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db/client";
import { chats } from "@/db/schema";
import { ExportError } from "@/ingest/chatgpt";
import { ingestExport, type UploadSummary } from "@/ingest/upload";
import { currentWorkspaceId } from "@/lib/workspace";

export type UploadState = { summary?: UploadSummary; error?: string };

export async function upload(_: UploadState, form: FormData): Promise<UploadState> {
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a file first." };
  try {
    return { summary: await ingestExport(getDb().db, currentWorkspaceId(), await file.text()) };
  } catch (error) {
    if (error instanceof ExportError) return { error: error.message };
    console.error("Upload failed", error);
    return { error: "The upload stopped partway. Check that the database is running, then upload the file again." };
  } finally {
    // Chats stored before a failure are kept, so show them.
    revalidatePath("/");
  }
}

export async function setSelected(ids: string[], selected: boolean): Promise<void> {
  const input = z.object({ ids: z.array(z.uuid()), selected: z.boolean() }).parse({ ids, selected });
  await getDb()
    .db.update(chats)
    .set({ selected: input.selected })
    .where(and(eq(chats.workspaceId, currentWorkspaceId()), inArray(chats.id, input.ids)));
  revalidatePath("/");
}

/** Removes a chat and its messages from the database. The export file is not touched. */
export async function deleteChat(id: string): Promise<void> {
  await getDb()
    .db.delete(chats)
    .where(and(eq(chats.workspaceId, currentWorkspaceId()), eq(chats.id, z.uuid().parse(id))));
  revalidatePath("/");
}
