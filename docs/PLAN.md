# Study Companion: plan

Draft 3, 2026-12-13. What to build is in [SPEC.md](SPEC.md).

## 1. Starting point

Already built: Next.js app with placeholder screens, Postgres, chat ingestion for the normalized shape, job worker, Claude client for single structured calls with cost tracking, and `pnpm export:trim`.

Not built: ChatGPT parser, upload, any pipeline step, tool loop, activity log, eval.

The 15 trimmed DSA chats hold about 300,000 characters of message text (roughly 75,000 tokens), so the single-call baseline fits in one prompt.

## 2. Milestones

| Milestone | Work | Done when |
| --- | --- | --- |
| M1 Ingest | ChatGPT parser with fixtures, upload, chat list with ticks | The 15 real chats are listed; the same file adds nothing twice; a longer version of a chat adds only the new messages |
| M2 First notes | Single call, quote check, preferences, new note tables, per-run cost cap, plain notes screen | Notes from the real chats have verified quotes; cost is recorded |
| M3 Eval | Fake chats, answer key, eval script; score the single call on both scores | One command prints the planted-item metrics, and your marked chats are scored by hand |
| M4 Pipeline | Extract, group and write; entry format with owner and version | A results table for both, and a choice of which makes the notes |
| M5 Agent | Tool loop, tools, code rules, limits; run from the command line | A new chat produces correct changes or a skip, with a saved record of its steps; user entries are never written |
| M6 Activity log | Cut-off date that can split a chat, activity log screen, entry editing, suggestions; rerun baseline and agent scores | Held-back and continued chats run in date order in the browser; the results table compares agent and rerun |
| M7 Demo | Save only ticked chats on upload (R-2), written results, one failure case, demo video, README | The README links the video, shows the results and gets someone else running |

**Checkpoint after M2:** read the notes on your own chats. If you would delete most of what they kept, or it is generic, fix the prompt before going on.

**If behind, cut in this order:**

1. Preferences
2. Live steps in the activity log (show them after each run)
3. `suggest_edit` screen (show suggestions in the activity log)
4. The pipeline's write step (show grouped findings as the notes)

Do not cut the eval or the protection of user entries.

## 3. Data to prepare

| Data | Needed by | Notes |
| --- | --- | --- |
| Parser fixtures in the export's shape, in `fixtures/chatgpt/` | M1 | Branched chat, voice chat, `thoughts` messages, empty root, attachment, unreadable chat. Copy the structure, never real content. |
| Your 15 trimmed chats | M1 | Ready in `exports/me/trimmed/`. To test updates on real data, hold back the newest 5, and the later messages of a few older ones. |
| Passages you marked as worth keeping, with a reason for each, in 8 of your chats | 5 chats in M2, 3 more by M3, all before seeing output for them | 5 shape the prompt and 3 are only for scoring. Keep them in `exports/`. |
| The same from one or two other people | Optional, M4 or later | Shows where people disagree |
| About 15 fake chats and their answer key | M3 | Writing them takes real time. Draft them during M1 and M2, or generate with a model and check every planted item by hand. At least two should be long, and one should be split into an earlier and a later part. |
| Exports from other people, including subjects other than DSA | Ask early; test from M4 | Study chats only, trimmed by them, with a clear yes. Each goes in its own `exports/<name>/` folder. Ask separately before showing any in the video. Keep one person's aside and untouched while tuning. |

Also add `runs/` to `.gitignore` before the first real run, because run files contain quotes from your chats.

## 4. Open questions

| ID | Question | Needed by | Default until answered |
| --- | --- | --- | --- |
| Q4 | Which verbosity and format choices? | M2 | Short or detailed; bullets or prose |
| Q5 | Are your preferences applied to the agent's writing too? | M5 | Yes |
| Q7 | Are you working full days? | M1 | Yes |

## 5. Blockers and risks

| Risk | Effect | Response |
| --- | --- | --- |
| The spending cap applies per job, and only to calls given a `jobId` | A script such as the eval can run without a cap | In M2, give every run a job, and cap repeated eval runs |
| The client is not streaming and defaults to 16,000 output tokens | The single call may run out of output | Check in M2; stream, or write one note per call |
| The client handles one structured call, not tools | The tool loop is new code and the most uncertain work | Get `skip` and `add_entry` working first, then add tools |
| Upload size limits in this Next.js version | A full export (2.8 MB for 36 chats) may be rejected | Read `node_modules/next/dist/docs/` before the M1 upload work |
| Exact-quote check fails on whitespace or code formatting | Good findings get dropped | Count rejections; normalize whitespace only if needed |
| Deciding that two mistakes are the same one is hard | Duplicate entries, or wrong resolves | Put both cases in the fake chats and measure them |
| The agent may not beat rerunning the pipeline on quality | Harder to justify the agent | Compare cost, stability and kept edits too, and report what you find |
| Fake chats are cleaner than real ones, and Claude may both write and read them | Scores look better than they are | Hand-edit them, use messy phrasing, check against your marked chats |
| Cost per run is unmeasured | Repeated eval runs add up | Measure in M2 and M5 before repeating |
| Some messages in an export may have no timestamp | A chat cannot be split correctly | Check in M1; fall back to the previous message's time |
| Editing a prompt in ChatGPT changes earlier messages | Message numbers shift and quotes lose their source | Compare message by message and treat everything after the change as new |
| "Worth keeping" is a matter of taste | The score is noisy and hard to improve on purpose | Keep it separate from the planted-item score; read the misses, not only the count |
| No real users | Cannot claim it helps anyone | Say it is tested by replay |

## 6. Suggested timeline

Assumes most of each day is spent on this. It is a judgment, not a measurement. The agent and activity log are the likeliest to run over, so keep a spare day or two if you can.

| Day | Milestone |
| --- | --- |
| 1 | M1 Ingest |
| 2 | M2 First notes |
| 3 | M3 Eval |
| 4 | M4 Pipeline |
| 5 | M5 Agent |
| 6 | M6 Activity log |
| 7 | M7 Demo |

In evenings only, expect about twice the calendar time or more.
