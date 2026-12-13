import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizedChat, unreadableChat } from "@/ingest/chat";
import { ExportError, parseExport } from "@/ingest/chatgpt";

const chats = parseExport(JSON.parse(readFileSync("fixtures/chatgpt/conversations.json", "utf8")));
const read = (id: string) => normalizedChat.parse(chats.find((c) => c.externalId === id));
const texts = (id: string) => read(id).messages.map((m) => m.text);

describe("ChatGPT export", () => {
  it("follows the current branch only", () => {
    expect(texts("fx-branched")).toEqual([
      "How does BFS find the shortest path?",
      "It visits nodes level by level, so the first visit uses the fewest edges.",
    ]);
  });

  it("reads voice transcripts", () => {
    expect(texts("fx-voice")).toEqual([
      "Why does a queue give level order?",
      "First in, first out keeps closer nodes ahead.",
    ]);
  });

  it("leaves out thoughts, hidden messages and tool traffic", () => {
    expect(texts("fx-thoughts")).toEqual(["When should I mark a node visited?", "Mark it when you add it to the queue."]);
  });

  it("gives an undated message the time of the one before", () => {
    const [first, second] = read("fx-thoughts").messages;
    expect(second!.sentAt).toBe(first!.sentAt);
  });

  it("keeps the text of a message with an attachment", () => {
    expect(texts("fx-attachment")[0]).toBe("Is this traversal right?");
  });

  it("lists a chat it cannot read", () => {
    expect(chats).toHaveLength(5);
    expect(unreadableChat.parse(chats.find((c) => c.externalId === "fx-unreadable")).title).toBe("Unreadable chat");
  });

  it("rejects a file that is not an export", () => {
    expect(() => parseExport({ a: 1 })).toThrow(ExportError);
    expect(() => parseExport([{ a: 1 }])).toThrow(ExportError);
  });
});
