export const MODELS = {
  cheap: "claude-haiku-5-5",
  strong: "claude-sonnet-5-5",
} as const;

export type Usage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
};

/** US dollars per million tokens. */
function rates(model: string, promptTokens: number) {
  if (model.startsWith("claude-haiku-5-5")) {
    return promptTokens > 100_000 ? { input: 0.5, output: 2.5 } : { input: 0.1, output: 0.5 };
  }
  // Sonnet 5.5, and Sonnet 5, which can serve a request as its fallback.
  if (model.startsWith("claude-sonnet-5")) return { input: 2, output: 10 };
  throw new Error(`No price listed for model "${model}"`);
}

export function costUsd(model: string, usage: Usage): number {
  const cacheWrite = usage.cache_creation_input_tokens ?? 0;
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  const rate = rates(model, usage.input_tokens + cacheWrite + cacheRead);
  // Cache reads are priced at the full input rate here, which can only overstate cost.
  const input = usage.input_tokens + cacheWrite * 1.25 + cacheRead;
  return (input * rate.input + usage.output_tokens * rate.output) / 1_000_000;
}
