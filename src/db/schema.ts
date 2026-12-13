import {
  boolean, doublePrecision, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const time = (name: string) => timestamp(name, { withTimezone: true });

export const chats = pgTable("chats", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull(),
  platform: text("platform", { enum: ["chatgpt", "seed"] }).notNull(),
  externalId: text("external_id").notNull(),
  title: text("title").notNull(),
  startedAt: time("started_at"),
  contentHash: text("content_hash").notNull(),
  readError: text("read_error"),
  /** The user's tick: only ticked chats are sent to the model. */
  selected: boolean("selected").notNull().default(true),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("chats_identity").on(t.workspaceId, t.platform, t.externalId)]);

export const messages = pgTable("messages", {
  id: id(),
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  text: text("text").notNull(),
  sentAt: time("sent_at"),
  /** Set once the message has been through the notes pipeline or the agent. */
  processedAt: time("processed_at"),
}, (t) => [uniqueIndex("messages_order").on(t.chatId, t.position)]);

export const jobs = pgTable("jobs", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull(),
  kind: text("kind").notNull(),
  payload: jsonb("payload").notNull().default({}),
  dedupeKey: text("dedupe_key").notNull(),
  status: text("status", { enum: ["queued", "running", "done", "failed"] }).notNull().default("queued"),
  attempts: integer("attempts").notNull().default(0),
  error: text("error"),
  leaseToken: uuid("lease_token"),
  leaseUntil: time("lease_until"),
  createdAt: createdAt(),
  finishedAt: time("finished_at"),
}, (t) => [
  uniqueIndex("jobs_dedupe").on(t.workspaceId, t.dedupeKey),
  index("jobs_status").on(t.status, t.createdAt),
]);

/** One model call: its cost, duration and any error. */
export const runSteps = pgTable("run_steps", {
  id: id(),
  jobId: uuid("job_id").references(() => jobs.id, { onDelete: "cascade" }),
  step: text("step").notNull(),
  model: text("model").notNull(),
  status: text("status", { enum: ["ok", "failed"] }).notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  costUsd: doublePrecision("cost_usd").notNull().default(0),
  durationMs: integer("duration_ms").notNull(),
  error: text("error"),
  createdAt: createdAt(),
}, (t) => [index("run_steps_job").on(t.jobId)]);
