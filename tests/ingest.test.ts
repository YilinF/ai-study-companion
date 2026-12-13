import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contentHash, normalizedChat } from "@/ingest/chat";

const fixtures = readdirSync("fixtures").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(`fixtures/${f}`, "utf8")));

describe("normalized chats", () => {
  it("accepts every fixture", () => {
    expect(fixtures).toHaveLength(3);
    for (const fixture of fixtures) expect(() => normalizedChat.parse(fixture)).not.toThrow();
  });

  it("hashes content, not the title", () => {
    const chat = normalizedChat.parse(fixtures[0]);
    expect(contentHash({ ...chat, title: "Renamed" })).toBe(contentHash(chat));
    expect(contentHash({ ...chat, messages: chat.messages.slice(1) })).not.toBe(contentHash(chat));
  });
});
