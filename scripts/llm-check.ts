// Makes one small, billed call to each model and shows the recorded cost.
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../src/db/client";
import { runSteps } from "../src/db/schema";
import { callStructured } from "../src/llm/client";
import { MODELS } from "../src/llm/cost";

const { db, close } = getDb();
try {
  for (const model of [MODELS.cheap, MODELS.strong]) {
    const result = await callStructured({
      db,
      model,
      step: "check",
      effort: "low",
      maxTokens: 2000,
      system: "Answer briefly.",
      user: "Which data structure does breadth-first search use to order nodes?",
      schema: z.object({ answer: z.string() }),
    });
    const [step] = await db
      .select()
      .from(runSteps)
      .where(eq(runSteps.model, model))
      .orderBy(desc(runSteps.createdAt))
      .limit(1);
    console.log(`${model}: "${result.answer}"`);
    console.log(`  ${step!.inputTokens} in, ${step!.outputTokens} out, $${step!.costUsd.toFixed(6)}`);
  }
} finally {
  await close();
}
