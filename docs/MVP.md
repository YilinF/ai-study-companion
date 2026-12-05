# Study Companion: MVP spec and plan

Draft 1, 2026-12-05. Scope: one weekend. For the MVP this document replaces [SPEC.md](SPEC.md) and [PLAN.md](PLAN.md), which remain the roadmap for later.

## 1. Goal

Upload a ChatGPT export once, describe what you are studying, approve a suggested goal and topics, and get snippets, notes and problem tables, with a report on how good they are against the goal.

The MVP must be something an end user can use on their own, not only a demo. It should show two things:

- A plain-language goal drives what the agent produces.
- The quality of that output is measured.

## 2. Scope

| In | Out (later) |
| --- | --- |
| One-time upload of a ChatGPT export | Claude exports, pasted chats, new or updated chats |
| Goal, topics and page specs drafted from a prompt | New topic proposals after approval |
| One batch generation: snippets, a note and a problem table per topic | Incremental edits and the agent tool loop |
| Web UI to browse results and remove items | Text editing, ownership, undo |
| Quality report | Labeled eval suite and model comparison |
| Runs locally, Postgres in Docker | MCP connector, Replay, hosting, diagrams, cards, images |

Because there is no connector, the localhost limitation (R-1 in [RISKS.md](RISKS.md)) does not affect the MVP. The app only makes outgoing calls to the Claude API.

## 3. User flow

1. **Upload** the export file.
2. **Describe the goal** in the prompt box, or pick a starter (DSA, med school, GMAT).
3. **Choose chats.** The app pre-ticks chats whose titles look relevant; you adjust the ticks.
4. **Review the draft:** topics, note and table specs, and rules. Rename or remove topics, then approve.
5. **Generate.** A progress view shows each step. Snippets are saved without further approval.
6. **Browse results** and remove anything unwanted.
7. **Read the quality report** and hand-check a sample.

## 4. Requirements

| ID | Requirement | Done when |
| --- | --- | --- |
| V-1 | Upload a ChatGPT export | Chats are listed with title and date; unreadable chats are listed too; uploading the same file again adds no duplicates |
| V-2 | Enter a goal prompt | At least three starters can fill the box |
| V-3 | Choose which chats to use | Relevant-looking chats are pre-ticked; only ticked chats have their messages sent to the model |
| V-4 | Draft a goal | Topics, specs and rules are shown; nothing is generated until you approve |
| V-5 | Assign chats to topics | Each ticked chat gets one or more topics, or is listed as not covered, with a reason |
| V-6 | Save snippets | Every saved snippet matches text in its source chat exactly and shows that chat's title and date |
| V-7 | Generate a note per topic | The note includes pseudocode where the goal asks for it and lists its source chats |
| V-8 | Generate a problem table per topic | Columns come from the approved spec, such as problem, approach, recursive or stack, and pseudocode |
| V-9 | Remove unwanted items | Snippets, notes and table rows can be removed |
| V-10 | Produce a quality report | Scores for topics, snippets and artifacts, each with counts and failing examples |
| V-11 | Show progress and cost | Each step shows status, tokens and cost; a failed step shows why and can be retried without repeating finished ones |
| V-12 | A new user can find their way without help | Each screen says what to do next; the upload screen explains how to get a ChatGPT export |
| V-13 | Problems are explained in plain language | A missing API key, wrong file or failed step says what happened and how to fix it |
| V-14 | Setup works from the README alone | Someone with Docker, Node 22 and their own Claude API key can run the app by following it |

## 5. UI

Five screens. Results are stored, so a finished run can be demoed without new model calls.

### Start (upload and goal)

```
+------------------------------------------------------+
| Study Companion                                      |
|                                                      |
| [ Drop your ChatGPT export here ]                    |
|                                                      |
| What are you studying?                               |
| +--------------------------------------------------+ |
| |                                                  | |
| +--------------------------------------------------+ |
| Starters: [DSA] [Med school] [GMAT]      [Continue]  |
+------------------------------------------------------+
```

### Choose chats

```
+------------------------------------------------------+
| Choose chats          Search: [__________]           |
| [x] BFS drills                     Dec 1             |
| [x] Graph review                   Nov 30            |
| [ ] Weekend plans                  Nov 29            |
| 2 selected · 0 unreadable            [Draft my goal] |
+------------------------------------------------------+
```

### Review draft

```
+------------------------------------------------------+
| Your goal: DSA interview prep                        |
| Topics:  [DFS  rename x]  [BFS  rename x]            |
| Pages:   Running note · Problem table                |
| Rules:   Keep recursive and stack solutions apart    |
| Estimated cost: shown here        [Approve, generate]|
+------------------------------------------------------+
```

### Results

```
+----------+-------------------------------------------+
| Topics   | BFS          [Notes] [Problems] [Snippets]|
|  DFS     |                                           |
| >BFS     | A queue gives level order...              |
|          |                                           |
| Not      | | Problem | Approach | Rec/Stack |   [x]  |
| covered  | Sources: BFS drills, Graph review         |
| Quality  |                                           |
+----------+-------------------------------------------+
```

### Quality report

```
+------------------------------------------------------+
| Quality against your goal                            |
| Topics     relevant 2/2 · overlaps 0 · missing 1     |
| Snippets   exact 18/18 · useful 14/18                |
| Artifacts  rules 9/10 · supported claims 31/33       |
| Hand check 0/20   "A queue gives level order"        |
|                   grader: useful   [Agree][Disagree] |
+------------------------------------------------------+
```

The numbers in these sketches are placeholders. A progress view sits between approval and results.

## 6. Pipeline

| Step | Model | Input | Output |
| --- | --- | --- | --- |
| Parse | None | Export file | Normalized chats |
| Preselect | Haiku 5.5 | Goal prompt, chat titles | Pre-ticked chats |
| Draft | Sonnet 5.5 | Goal prompt, titles and opening messages of ticked chats | Topics, specs, rules |
| Assign | Sonnet 5.5 | One chat, the approved topics | Topics or not covered, with reason |
| Extract | Sonnet 5.5 | One chat, its topics | Candidate snippets |
| Verify | None | Candidates, chat text | Only exact matches are kept |
| Compose | Sonnet 5.5 | One topic, its chats, spec, rules | Note and problem table |
| Grade | Haiku 5.5 | Goal, outputs, source text | Scores with reasons |

- Every model step uses structured outputs. There is no tool loop.
- The model constraints in SPEC section 6 apply, including refusal and `max_tokens` handling.
- Chat text is data, never instructions. Rendered Markdown is sanitized and raw HTML is disallowed.
- A spending cap stops generation. The default is $2 per run, which is a guess; measure it on Day 1.
- Very long chats are split. The size limit is set after seeing the real export.

## 7. Data

Postgres, using the same table names as SPEC section 7 where they overlap, so later work adds to the schema.

| Table | Holds |
| --- | --- |
| `goals`, `topics` | The approved goal, specs, rules and topics |
| `chats`, `messages` | Normalized chats; unique on platform and external id |
| `goal_chats` | Which chats were pre-ticked and which you chose; why a chat is not covered |
| `chat_topics` | Assignments and reasons |
| `pages`, `blocks` | One text block (note) and one table block per topic |
| `snippets` | Exact quotes, source chat, removed flag |
| `jobs`, `run_steps` | Step status, tokens, cost, error |
| `grades` | Item, check, score, reason, your agree or disagree |

Removed items are hidden, not erased, so the report still describes what was generated.

### Designed for hosting later

The MVP is local, but these choices keep a hosted version from needing a rewrite:

- Root tables carry a workspace id, and one function decides the current workspace.
- Settings and the API key come from environment variables and stay on the server.
- All data lives in Postgres, not in files on the web server.
- Long work runs in a worker that claims jobs with a lease, so there can be more than one.
- Spending is recorded for every model call and capped per goal.

Hosting still needs sign-in, access checks on every request, upload limits, data expiry or deletion, and abuse handling.

## 8. Quality report

| Output | Check | How | Starting target |
| --- | --- | --- | --- |
| Chat selection | Preselect compared with your final ticks | Code | Reported |
| Topics | Each is relevant to the goal | Grader | All |
| Topics | Overlapping pairs; important concepts missing | Grader | No overlaps; missing ones listed |
| Snippets | Exact match in the source | Code | All saved; rejected count reported |
| Snippets | Useful for the goal and under the right topic | Grader | 80% |
| Notes and tables | Follow each rule | Grader | 90% |
| Notes and tables | Claims supported by the source chats | Grader | 95% |

You hand-check 20 graded items. Report counts beside percentages, and how often you agreed with the grader. One export from one person shows how the app did on your data, not how it would do in general. Targets are guesses until the first run.

## 9. Scaffolding plan

Scaffolding (S1 to S7) was completed on 2026-12-05.

### Before starting

- [x] Node 22
- [x] pnpm 10.12.4
- [x] Docker Desktop running
- [x] Claude API key
- [ ] ChatGPT export in `exports/`, which git ignores (needed for the parser, not for scaffolding)

### Layout

```
docker-compose.yml      Postgres only, on 127.0.0.1:5433
.env.example            DATABASE_URL, ANTHROPIC_API_KEY, spending cap
src/app/                Next.js screens and API routes
src/components/         UI components
src/db/                 Drizzle schema and migrations
src/ingest/             Normalized chat format, ChatGPT parser
src/pipeline/           One file per step in section 6
src/llm/                Claude client, cost tracking
src/worker/             Polls the jobs table
src/eval/               Graders and report
fixtures/               Hand-written, synthetic chats
scripts/                Seed and check scripts
drizzle/                Generated migrations
tests/
```

### Steps

| # | Step | Check |
| --- | --- | --- |
| S1 | Next.js (App Router), TypeScript 5.9, Tailwind, Vitest, pnpm | Typecheck, test and build pass |
| S2 | Docker Compose with the pgvector Postgres image (D7) | Database accepts connections |
| S3 | Drizzle schema and first migration for section 7 | Migration applies to an empty database |
| S4 | Worker that claims one job at a time and records failures | A test job completes; a failing one shows its error |
| S5 | Claude client; one call to each model | Both respond and cost is recorded |
| S6 | Empty versions of the five screens, with navigation | Each loads |
| S7 | Three hand-written fixture chats, one off-topic | They load into the database |

The web app and worker run on the host with `pnpm`; only Postgres runs in Docker. Containerizing them (FR-32) comes later.

## 10. Weekend plan

Scaffolding (S1 to S7) is best done before Day 1.

| When | Work | Done when |
| --- | --- | --- |
| Day 1 morning | Parser, upload, goal prompt, chat picker | The real export lists its chats |
| Day 1 afternoon | Preselect, draft, review screen, assign | An approved goal has chats assigned |
| Day 1 evening | Extract and verify snippets; measure cost | Gate below passes |
| Day 2 morning | Compose notes and tables; results screen | One topic reads well end to end |
| Day 2 afternoon | Graders, quality report, hand check | Report shows all rows in section 8 |
| Day 2 evening | Removing items, progress and errors, demo run, README | The demo script works |

**Gate at the end of Day 1:** on your DSA chats, topics make sense to you, and most of 10 randomly chosen snippets are worth keeping. If not, fix the prompts before building further.

**If behind, cut in this order:** model preselection (tick by hand), starters, the hand-check buttons (check on paper), removing items. Keep the upload, draft approval, results screen and quality report.

## 11. Demo script

1. Show the export's chat list.
2. Enter the DSA prompt, tick chats and approve the draft.
3. Open a finished run: BFS note, problem table and snippets with their sources.
4. Show the quality report, including something that failed.

Demo recordings should use fixtures or chats you are comfortable showing.

## 12. Risks

| Risk | Response |
| --- | --- |
| The export format is unknown until the file arrives (R-4) | Build on fixtures first; write the parser against the real file |
| The export holds all your chats, including personal ones | Keep it in `exports/`; only titles are sent for preselection, and messages only for ticked chats |
| Cost per run is unmeasured (R-12) | Spending cap; measure on Day 1 |
| A Claude model grades Claude output (R-9) | Hand-check 20 items and publish agreement |
| The weekend is still tight | Gate and cut list above |
