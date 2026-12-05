import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { jobs } from "../db/schema";

export const MAX_ATTEMPTS = 3;
export const LEASE_SECONDS = 600;

export type Job = typeof jobs.$inferSelect;
export type Handler = (job: Job, db: Db) => Promise<void>;

/** An error that retrying cannot fix, such as a model refusal or a reached spending cap. */
export class PermanentError extends Error {}

export async function enqueue(
  db: Db,
  job: { workspaceId: string; kind: string; dedupeKey: string; goalId?: string; payload?: unknown },
): Promise<boolean> {
  const rows = await db.insert(jobs).values(job).onConflictDoNothing().returning({ id: jobs.id });
  return rows.length > 0;
}

/** Puts a failed job back in the queue. Finished jobs are left alone. */
export async function retry(db: Db, jobId: string): Promise<boolean> {
  const rows = await db
    .update(jobs)
    .set({ status: "queued", attempts: 0, error: null, finishedAt: null })
    .where(and(eq(jobs.id, jobId), eq(jobs.status, "failed")))
    .returning({ id: jobs.id });
  return rows.length > 0;
}

/** Claims the oldest queued job, or a running one whose lease has expired. */
export async function claim(db: Db, leaseSeconds = LEASE_SECONDS): Promise<Job | null> {
  // A job that keeps killing its worker must not be reclaimed forever.
  await db.execute(sql`
    update jobs set status = 'failed', finished_at = now(),
      error = 'The worker stopped before finishing this job too many times.'
    where status = 'running' and lease_until < now() and attempts >= ${MAX_ATTEMPTS}`);

  const token = randomUUID();
  const claimed = await db.execute<{ id: string }>(sql`
    update jobs set status = 'running', attempts = attempts + 1, lease_token = ${token},
      lease_until = now() + make_interval(secs => ${leaseSeconds})
    where id = (
      select id from jobs
      where status = 'queued' or (status = 'running' and lease_until < now())
      order by created_at
      for update skip locked
      limit 1
    )
    returning id`);
  const id = claimed[0]?.id;
  if (!id) return null;
  const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
  return job ?? null;
}

/** Records the outcome, unless another worker has since reclaimed the job. */
async function settle(db: Db, job: Job, changes: Partial<Job>): Promise<boolean> {
  const rows = await db
    .update(jobs)
    .set({ ...changes, leaseToken: null, leaseUntil: null })
    .where(and(eq(jobs.id, job.id), eq(jobs.leaseToken, job.leaseToken!)))
    .returning({ id: jobs.id });
  return rows.length > 0;
}

export const complete = (db: Db, job: Job) =>
  settle(db, job, { status: "done", error: null, finishedAt: new Date() });

export function fail(db: Db, job: Job, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const final = error instanceof PermanentError || job.attempts >= MAX_ATTEMPTS;
  return settle(db, job, {
    status: final ? "failed" : "queued",
    error: message,
    finishedAt: final ? new Date() : null,
  });
}

/** Runs one job if there is one. Returns false when the queue is empty. */
export async function runOnce(db: Db, handlers: Record<string, Handler>): Promise<boolean> {
  const job = await claim(db);
  if (!job) return false;
  try {
    const handler = handlers[job.kind];
    if (!handler) throw new PermanentError(`No handler for job kind "${job.kind}"`);
    await handler(job, db);
    await complete(db, job);
  } catch (error) {
    await fail(db, job, error);
  }
  return true;
}
