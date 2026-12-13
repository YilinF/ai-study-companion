ALTER TABLE "blocks" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "chat_topics" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "goal_chats" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "goals" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "grades" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "snippets" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "topics" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "blocks" CASCADE;--> statement-breakpoint
DROP TABLE "chat_topics" CASCADE;--> statement-breakpoint
DROP TABLE "goal_chats" CASCADE;--> statement-breakpoint
DROP TABLE "goals" CASCADE;--> statement-breakpoint
DROP TABLE "grades" CASCADE;--> statement-breakpoint
DROP TABLE "pages" CASCADE;--> statement-breakpoint
DROP TABLE "snippets" CASCADE;--> statement-breakpoint
DROP TABLE "topics" CASCADE;--> statement-breakpoint
ALTER TABLE "jobs" DROP CONSTRAINT IF EXISTS "jobs_goal_id_goals_id_fk";
--> statement-breakpoint
ALTER TABLE "run_steps" DROP CONSTRAINT IF EXISTS "run_steps_goal_id_goals_id_fk";
--> statement-breakpoint
DROP INDEX "run_steps_goal";--> statement-breakpoint
CREATE INDEX "run_steps_job" ON "run_steps" USING btree ("job_id");--> statement-breakpoint
ALTER TABLE "jobs" DROP COLUMN "goal_id";--> statement-breakpoint
ALTER TABLE "run_steps" DROP COLUMN "goal_id";