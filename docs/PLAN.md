# Study Companion: milestone plan

Draft 1, 2026-12-02. Requirements (FR) are defined in [SPEC.md](SPEC.md); risks (R) and open questions (Q) in [RISKS.md](RISKS.md).

Dates assume one person. A milestone is done when its exit criteria pass, not when its date arrives.

| | Milestone | Dates | Proves |
| --- | --- | --- | --- |
| M0 | Foundation | Thu-Fri, Dec 3-4 | |
| M1 | Ingest and goals | Sat, Dec 5, morning | |
| M2 | Decide | Sat, Dec 5 | C2, first measure of C3 |
| M3 | Act | Sun, Dec 6, morning | C2 |
| M4 | Core UI and demo | Sun, Dec 6 | C1 with a seeded goal |
| M5 | Imports and editing | Dec 7-12 | C1 in full |
| M6 | Full evals and MCP | Dec 12-17 | C3 |
| M7 | Presentation and hosting | Dec 18-20 | |

The weekend is tight even with this reduced scope. If M2's gate fails on Saturday, spend Sunday fixing it and move M4 to the following week.

## M0: Foundation

**Covers:** FR-32

- [ ] Node 22, pnpm, TypeScript 5.9, Next.js, Tailwind, Drizzle, Vitest (R-13)
- [ ] Docker Compose: Postgres, migrations, web, worker; ports bound to 127.0.0.1
- [ ] Schema and first migration for every table in SPEC section 7
- [ ] Worker: claim, lease, retry, reclaim
- [ ] CI: typecheck, tests, build
- [ ] Claude API key working; confirm both model ids with one call each
- [ ] Confirm that Claude Desktop runs a trivial local stdio server (R-1)
- [ ] Hand-write 5 chats, including 1 off-topic: these become eval cases

**Exit:** `docker compose up` from a clean clone boots everything; a test job is picked up; killing the worker mid-job leads to it being reclaimed.

## M1: Ingest and goals

**Needs:** M0. **Covers:** FR-1, FR-7, FR-8, FR-9

- [ ] Seed script for the DSA goal
- [ ] Normalized chat format and the single ingest function
- [ ] Paste form and fixture loader
- [ ] Incremental processing of chats that grow

**Exit:** the same chat sent twice creates one job; adding a message creates one more; tests cover all four rules in SPEC section 8.

## M2: Decide

**Needs:** M1. **Covers:** FR-11, FR-12, FR-13

- [ ] Claude client: structured calls, cost tracking, refusal handling
- [ ] Gate, route and plan steps; step cap and budget
- [ ] Trace and decision records
- [ ] 10 labeled cases, at least 3 off-topic
- [ ] Eval runner for gate and routing
- [ ] Record the measured cost per chat in DECISIONS.md

**Exit, and the gate for Sunday:** correct act or skip on at least 9 of 10 cases, and no off-topic update, in two consecutive runs. This replaces the gate in the proposal's weekend plan (R-11).

**Cut first:** nothing here.

## M3: Act

**Needs:** M2 gate. **Covers:** FR-5, FR-6, FR-14, FR-15, FR-18, FR-20

- [ ] Policy function from SPEC section 4, with a test per row of the table
- [ ] Append-only tool loop and the M3 tools
- [ ] Versioned writes, change log, undo
- [ ] Proposals: create, deduplicate, accept, dismiss, re-queue

**Exit:** tests prove no tool can write to a user-owned block or row; a run killed midway leaves no edits; undo after a later edit is refused.

**Cut first:** `add_code`.

## M4: Core UI and demo

**Needs:** M3. **Covers:** FR-4, FR-12, FR-19, FR-21, FR-27, FR-30

- [ ] Three tabs, activity feed with reasons, run trace
- [ ] Approval cards for topics and edits
- [ ] Topic pages rendering text, table and code; plain text editing that flips ownership
- [ ] Record a run; Replay button
- [ ] MCP over stdio: `list_goals`, `log_session`

**Exit:** this script works end to end: open the seeded DSA goal; Replay shows an update, a topic card and a skip; edit a note and see the next run suggest instead of overwrite; log a session from Claude Desktop and watch the feed update.

**Cut first:** topic rename and merge (keep accept and dismiss), then the trace screen's styling. **Never cut:** the feed with reasons, approval cards, Replay, `log_session`.

## M5: Imports and editing

**Needs:** M4; real exports from both platforms (Q1). **Covers:** FR-2, FR-3, FR-4, FR-10, FR-22, FR-23, FR-24, FR-25, FR-26, FR-33

- [ ] ChatGPT and Claude parsers, written against real exports with personal details removed from fixtures
- [ ] Chat picker
- [ ] Goal drafting and confirmation
- [ ] BlockNote trial, half a day: do the agent's small edits survive a round trip? If not, use per-block editors (R-7)
- [ ] Snippets: highlight to save, automatic saving by the agent, filters
- [ ] Delete-everything

**Exit:** real exports import, with failures listed; a goal drafted from scratch drives a run; editing any block type flips ownership.

**Cut first:** automatic snippet saving, starter prompts, reordering.

## M6: Full evals and MCP

**Needs:** M5. **Covers:** FR-16, FR-28, FR-29, FR-31

- [ ] About 40 labeled cases in the SPEC mix, split dev and test
- [ ] LLM grader, checked by hand on 20 items
- [ ] Two model setups, three runs each
- [ ] Remaining MCP tools; HTTP transport with a token; tunnel instructions (R-1)
- [ ] Diagram and card tools

**Exit:** one command produces the results table; the test split was run only for the final report; HTTP MCP works from claude.ai and rejects a wrong token.

**Cut first:** cards, then the second model setup.

## M7: Presentation and hosting

**Needs:** M6. **Covers:** FR-17

- [ ] README: pitch, GIF, setup, example trace with a skip, eval table, limits
- [ ] Two-minute demo video
- [ ] License (Q5), name check, refreshed market table (R-14)
- [ ] Image attach and, if a provider is chosen (Q3), generation
- [ ] Static Replay page on a free tier (decision D5)

**Exit:** someone else gets the app running from the README alone; the published Replay contains only synthetic data.

**Cut first:** image generation, static Replay, then the video (a GIF replaces it).

## Deferred

The proposal's hosted "Try it with one chat" needs rate limits, a spending cap, data expiry and abuse handling. It is not scheduled. Everything under "Future refinements" also stays deferred.

## Coverage of the proposal

| Proposal item | Requirements | Milestone |
| --- | --- | --- |
| Study goals | FR-1, FR-2, FR-3 | M1, M5 |
| Topics grow by proposal | FR-4, FR-5, FR-6 | M3, M4, M5 |
| Import chats | FR-7, FR-8, FR-9, FR-10 | M1, M5 |
| Update agent and harness | FR-11 to FR-14 | M2, M3 |
| Agent content tools | FR-15, FR-16, FR-17 | M3, M6, M7 |
| Activity feed with reasons | FR-12 | M2, M4 |
| Topic pages and blocks | FR-22 | M4 (three types), M5, M6 |
| Snippets | FR-24, FR-25, FR-26 | M5 |
| Editing with ownership, undo | FR-18, FR-19, FR-20, FR-23 | M3, M4, M5 |
| Approvals | FR-21 | M4 |
| MCP connector | FR-27, FR-28, FR-29 | M4, M6 |
| Replay | FR-30 | M4 |
| Evals | FR-31 | M2 (partial), M6 |
| Docker Compose | FR-32 | M0 |
| Delete everything | FR-33 | M5 |
| Embeddings | Deferred (D7) | |
| Hosted Replay | FR-30 | M7 |
| Hosted "Try it with one chat" | Deferred | |
| README, video | No FR | M7 |
| Background sync | Out of scope | |
