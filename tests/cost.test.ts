import { describe, expect, it } from "vitest";
import { costUsd, MODELS } from "@/llm/cost";

describe("costUsd", () => {
  it("prices Sonnet per million tokens", () => {
    expect(costUsd(MODELS.strong, { input_tokens: 1_000_000, output_tokens: 1_000_000 })).toBeCloseTo(12);
  });

  it("charges Haiku more for prompts over 100K tokens", () => {
    expect(costUsd(MODELS.cheap, { input_tokens: 100_000, output_tokens: 0 })).toBeCloseTo(0.01);
    expect(costUsd(MODELS.cheap, { input_tokens: 200_000, output_tokens: 0 })).toBeCloseTo(0.1);
  });

  it("refuses to guess the price of an unknown model", () => {
    expect(() => costUsd("something-else", { input_tokens: 1, output_tokens: 1 })).toThrow();
  });
});
