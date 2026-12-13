import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { eq, sql } from "drizzle-orm";
import type { z } from "zod";
import type { Db } from "../db/client";
import { runSteps } from "../db/schema";
import { env } from "../lib/env";
import { PermanentError } from "../worker/queue";
import { costUsd, MODELS } from "./cost";

export type StructuredCall<T extends z.ZodType> = {
  db: Db;
  step: string;
  model: (typeof MODELS)[keyof typeof MODELS];
  effort: "low" | "medium" | "high";
  system: string;
  user: string;
  schema: T;
  maxTokens?: number;
  /** The run this call belongs to. The spending cap applies to each run. */
  jobId?: string;
};

export async function spentUsd(db: Db, jobId: string): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${runSteps.costUsd}), 0)` })
    .from(runSteps)
    .where(eq(runSteps.jobId, jobId));
  return Number(row?.total ?? 0);
}

/** One model call that returns data matching `schema`, with its cost recorded. */
export async function callStructured<T extends z.ZodType>(call: StructuredCall<T>): Promise<z.infer<T>> {
  if (!env.hasApiKey) {
    throw new PermanentError("ANTHROPIC_API_KEY is missing. Add it to .env and restart.");
  }
  if (call.jobId && (await spentUsd(call.db, call.jobId)) >= env.spendingCapUsd) {
    throw new PermanentError(`The spending cap of $${env.spendingCapUsd} for this run has been reached.`);
  }

  const started = Date.now();
  const record = { jobId: call.jobId, step: call.step, model: call.model };
  const usage = { inputTokens: 0, outputTokens: 0, costUsd: 0 };
  try {
    // Sonnet can hand a refused request to a fallback model; Haiku has no server-side fallback.
    const fallback =
      call.model === MODELS.strong
        ? { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const }
        : {};
    const response = await new Anthropic().beta.messages.create({
      ...fallback,
      model: call.model,
      max_tokens: call.maxTokens ?? 16000,
      system: call.system,
      messages: [{ role: "user", content: call.user }],
      output_config: { effort: call.effort, format: zodOutputFormat(call.schema) },
    });

    // With a fallback, each attempt is listed separately and billed at its own model's rate.
    const attempts = response.usage.iterations?.length
      ? response.usage.iterations.map((a) => ({ model: ("model" in a && a.model) || call.model, usage: a }))
      : [{ model: response.model, usage: response.usage }];
    for (const attempt of attempts) {
      usage.inputTokens += attempt.usage.input_tokens;
      usage.outputTokens += attempt.usage.output_tokens;
      usage.costUsd += costUsd(attempt.model, attempt.usage);
    }

    if (response.stop_reason === "refusal") {
      const category = response.stop_details?.category ?? "unspecified";
      throw new PermanentError(`The model declined this request (category: ${category}).`);
    }
    if (response.stop_reason === "max_tokens") {
      throw new Error("The model ran out of output tokens before finishing.");
    }
    // The response may start with thinking blocks. After a fallback, only text that follows it counts.
    const lastSwitch = response.content.map((b) => b.type as string).lastIndexOf("fallback");
    const text = response.content
      .slice(lastSwitch + 1)
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("");
    const data = call.schema.parse(JSON.parse(text)) as z.infer<T>;

    await call.db.insert(runSteps).values({ ...record, ...usage, status: "ok", durationMs: Date.now() - started });
    return data;
  } catch (error) {
    await call.db.insert(runSteps).values({
      ...record,
      ...usage,
      status: "failed",
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    });
    if (error instanceof Anthropic.AuthenticationError) {
      throw new PermanentError("The Claude API rejected the key. Check ANTHROPIC_API_KEY in .env.");
    }
    throw error;
  }
}
