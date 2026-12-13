import { createHash } from "node:crypto";
import { z } from "zod";
import type { NormalizedChat, UnreadableChat } from "./chat";

/** A file that is not a ChatGPT export at all. The message is shown to the user. */
export class ExportError extends Error {}

// Only the fields we use. Real exports carry many more.
const conversation = z.object({
  conversation_id: z.string().nullish(),
  id: z.string().nullish(),
  title: z.string().nullish(),
  create_time: z.number().nullish(),
  current_node: z.string().nullish(),
  mapping: z.record(z.string(), z.unknown()),
});

const node = z.object({
  parent: z.string().nullish(),
  message: z.object({
    author: z.object({ role: z.string() }),
    create_time: z.number().nullish(),
    content: z.object({ content_type: z.string(), parts: z.array(z.unknown()).nullish() }),
    recipient: z.string().nullish(),
    metadata: z.object({ is_visually_hidden_from_conversation: z.boolean().nullish() }).nullish(),
  }).nullish(),
});

const isoTime = (seconds: number | null | undefined) => {
  const date = typeof seconds === "number" ? new Date(seconds * 1000) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
};

/** Typed text and voice transcripts. Images, audio and files are left out. */
function textOf(parts: unknown[]): string {
  return parts
    .map((part) => {
      if (typeof part === "string") return part;
      const transcript = z.object({ content_type: z.literal("audio_transcription"), text: z.string() }).safeParse(part);
      return transcript.success ? transcript.data.text : "";
    })
    .filter((text) => text.trim())
    .join("\n")
    .replaceAll("\u0000", ""); // Postgres cannot store this character.
}

/** The branch on screen: from the current node up to the root. Edited-away branches are not on it. */
function activePath(mapping: Record<string, unknown>, current: string) {
  const path: z.infer<typeof node>[] = [];
  const seen = new Set<string>();
  for (let id: string | null | undefined = current; id && !seen.has(id); ) {
    seen.add(id);
    const parsed = node.parse(mapping[id]);
    path.push(parsed);
    id = parsed.parent;
  }
  return path.reverse();
}

function readMessages(mapping: Record<string, unknown>, current: string, startedAt: string | null) {
  const messages: NormalizedChat["messages"] = [];
  let previous = startedAt;
  for (const { message } of activePath(mapping, current)) {
    if (!message) continue;
    const { role } = message.author;
    const type = message.content.content_type;
    if (role !== "user" && role !== "assistant") continue;
    // Skips thoughts, reasoning recaps and the like.
    if (type !== "text" && type !== "multimodal_text") continue;
    // A recipient other than "all" means the model was calling a tool, not talking to the user.
    if (message.recipient && message.recipient !== "all") continue;
    if (message.metadata?.is_visually_hidden_from_conversation) continue;
    const text = textOf(message.content.parts ?? []);
    if (!text) continue;
    // A message with no timestamp takes the one before it, so a chat can still be split by date.
    previous = isoTime(message.create_time) ?? previous;
    messages.push({ role, text, sentAt: previous });
  }
  return messages;
}

function readChat(input: unknown): NormalizedChat | UnreadableChat {
  const parsed = conversation.safeParse(input);
  // Keep whatever identifies the chat, so that a broken one is still listed, and listed once.
  const loose = z.object({
    conversation_id: z.string().nullish().catch(null),
    id: z.string().nullish().catch(null),
    title: z.string().nullish().catch(null),
    create_time: z.number().nullish().catch(null),
  }).catch({}).parse(input);
  const startedAt = isoTime(loose.create_time);
  const chat = {
    platform: "chatgpt" as const,
    externalId: loose.conversation_id || loose.id
      || createHash("sha256").update(JSON.stringify(input)).digest("hex"),
    title: loose.title?.replaceAll("\u0000", "").trim() || "Untitled chat",
    startedAt,
  };
  if (!parsed.success || !parsed.data.current_node) {
    return { ...chat, readError: "This chat is not in the expected format." };
  }
  try {
    const messages = readMessages(parsed.data.mapping, parsed.data.current_node, startedAt);
    return messages.length ? { ...chat, messages } : { ...chat, readError: "This chat has no readable text." };
  } catch {
    return { ...chat, readError: "This chat is not in the expected format." };
  }
}

/** Reads the parsed contents of conversations.json. */
export function parseExport(data: unknown): (NormalizedChat | UnreadableChat)[] {
  const looksLikeChats = Array.isArray(data) && data.some((c) => c && typeof c === "object" && "mapping" in c);
  if (!looksLikeChats) {
    throw new ExportError("This is not a ChatGPT export. Choose the conversations.json file from your export.");
  }
  return (data as unknown[]).map(readChat);
}
