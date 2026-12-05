import {
  boolean, doublePrecision, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const time = (name: string) => timestamp(name, { withTimezone: true });
const removed = () => boolean("removed").notNull().default(false);

export const goals = pgTable("goals", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull(),
  prompt: text("prompt").notNull(),
  title: text("title"),
  specs: jsonb("specs").notNull().default([]),
  rules: jsonb("rules").$type<string[]>().notNull().default([]),
  status: text("status", { enum: ["draft", "approved"] }).notNull().default("draft"),
  createdAt: createdAt(),
});

export const topics = pgTable("topics", {
  id: id(),
  goalId: uuid("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  position: integer("position").notNull().default(0),
}, (t) => [uniqueIndex("topics_goal_name").on(t.goalId, t.name)]);

export const chats = pgTable("chats", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull(),
  platform: text("platform", { enum: ["chatgpt", "seed"] }).notNull(),
  externalId: text("external_id").notNull(),
  title: text("title").notNull(),
  startedAt: time("started_at"),
  contentHash: text("content_hash").notNull(),
  readError: text("read_error"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("chats_identity").on(t.workspaceId, t.platform, t.externalId)]);

export const messages = pgTable("messages", {
  id: id(),
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  text: text("text").notNull(),
}, (t) => [uniqueIndex("messages_order").on(t.chatId, t.position)]);

/** Which chats a goal considered: what the app pre-ticked and what the user chose. */
export const goalChats = pgTable("goal_chats", {
  goalId: uuid("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  preselected: boolean("preselected").notNull().default(false),
  selected: boolean("selected").notNull().default(false),
  notCoveredReason: text("not_covered_reason"),
}, (t) => [primaryKey({ columns: [t.goalId, t.chatId] })]);

export const chatTopics = pgTable("chat_topics", {
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  topicId: uuid("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
}, (t) => [primaryKey({ columns: [t.chatId, t.topicId] })]);

export const pages = pgTable("pages", {
  id: id(),
  topicId: uuid("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("pages_topic").on(t.topicId)]);

export const blocks = pgTable("blocks", {
  id: id(),
  pageId: uuid("page_id").notNull().references(() => pages.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["text", "table"] }).notNull(),
  position: integer("position").notNull(),
  content: jsonb("content").notNull(),
  removed: removed(),
}, (t) => [uniqueIndex("blocks_order").on(t.pageId, t.position)]);

export const snippets = pgTable("snippets", {
  id: id(),
  topicId: uuid("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  removed: removed(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("snippets_unique").on(t.topicId, t.chatId, t.text)]);

export const jobs = pgTable("jobs", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull(),
  goalId: uuid("goal_id").references(() => goals.id, { onDelete: "cascade" }),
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
  goalId: uuid("goal_id").references(() => goals.id, { onDelete: "cascade" }),
  step: text("step").notNull(),
  model: text("model").notNull(),
  status: text("status", { enum: ["ok", "failed"] }).notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  costUsd: doublePrecision("cost_usd").notNull().default(0),
  durationMs: integer("duration_ms").notNull(),
  error: text("error"),
  createdAt: createdAt(),
}, (t) => [index("run_steps_goal").on(t.goalId)]);

export const grades = pgTable("grades", {
  id: id(),
  goalId: uuid("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  itemType: text("item_type", { enum: ["topic", "snippet", "note", "table_row"] }).notNull(),
  itemId: text("item_id").notNull(),
  check: text("check").notNull(),
  passed: boolean("passed").notNull(),
  reason: text("reason").notNull(),
  userAgrees: boolean("user_agrees"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("grades_item_check").on(t.goalId, t.itemType, t.itemId, t.check)]);
