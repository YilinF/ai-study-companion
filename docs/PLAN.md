# Study Companion: plan

Draft 3, 2026-12-13. What to build is in [SPEC.md](SPEC.md).

## 1. Starting point

Already built: Next.js app with placeholder screens, Postgres, chat ingestion for the normalized shape, job worker, Claude client for single structured calls with cost tracking, and `pnpm export:trim`.

Not built: ChatGPT parser, upload, any pipeline step, tool loop, activity log, eval.

The 15 trimmed DSA chats hold about 300,000 characters of message text (roughly 75,000 tokens), so the single-call baseline fits in one prompt.

## 2. Milestones

Each milestone has the same four parts. A milestone is finished when every **Verify** line passes, not when the work feels done.

- **Build:** what gets made.
- **You do:** work only you can do, and when it must be finished.
- **Verify:** checks anyone can run. `Requirement` numbers are in [SPEC.md](SPEC.md).
- **Handoff:** what the next milestone starts from.

### M1 Ingest

- **Build:** ChatGPT parser with fixtures; upload; chat list with ticks (R-1, R-2, R-13).
- **You do:** read `node_modules/next/dist/docs/` on upload size limits before the upload work.
- **Verify:**
  - `pnpm test` passes, including parser fixtures for a branched chat, voice chat, `thoughts` messages, empty root, attachment and unreadable chat.
  - Uploading the 15 real chats lists 15 with titles and dates; unreadable ones are listed too.
  - Uploading the same file again adds 0 chats and 0 messages.
  - Uploading a longer version of one chat adds only its new messages.
  - Every message has a timestamp, or falls back to the previous message's.
- **Handoff:** the database holds chats and messages, each with a time and a processed flag. M2 reads only from there.

### M2 First notes

- **Build:** single call over all ticked chats; quote check; quotes saved as snippets; preferences; note, entry and snippet tables; per-run cost cap; plain notes screen (R-3, R-4, R-5, R-14 for stored snippets).
- **You do, before the prompt is written:** mark passages in 5 of your chats, with a reason for each (see section 3). Do this before looking at any output for those chats.
- **Verify:**
  - One run on the 15 real chats ends with notes, and every entry has a kind, a reason and quotes.
  - Every quote shown matches its message exactly; the run reports how many quotes were rejected.
  - Every run, including scripts, has a job, so the cost cap applies; the run's cost is recorded.
  - A run that goes over the cap stops and says so.
  - The call does not run out of output (default 16,000 tokens). If it does, stream or write one note per call.
  - With no preferences it still generates; changing one preference changes the output.
- **Checkpoint (read before M3):** read the notes against your marks. If you would delete most of them, or they are generic, fix the prompt first. Write down what you changed.
- **Handoff:** a baseline notes run you can reproduce, a measured cost per run, and your 5 marked chats turned into prompt guidance.

### M3 Eval

- **Build:** about 15 fake chats and an answer key in `fixtures/eval/`; an eval script (R-12).
- **You do:** mark 3 more chats, kept out of the prompt, before seeing any output for them. Draft the fake chats during M1 and M2: at least two long ones, one split into an earlier and a later part, one with instructions aimed at the model, some outside DSA. Hand-edit them to be messy, and check every planted item.
- **Verify:**
  - One command scores the single call and prints planted items found, false findings, open or resolved correct and quotes verified.
  - The score is written to `runs/` (ignored by git).
  - Each version is run 3 times and the range is reported.
  - "Worth keeping" is scored by hand on your 3 held-out chats, and reported separately from the planted-item score.
- **Handoff:** a results table with one row (single call). M4 and M5 add rows to it.

### M4 Pipeline

- **Build:** extract, group, write; entry format with owner and version (SPEC section 3).
- **Verify:**
  - The pipeline passes the same eval command as M3.
  - The results table has single call and pipeline side by side, with cost and time.
  - You choose which one makes the notes, and write one line on why.
  - Both cases of "same mistake worded differently" are in the fake chats and counted.
- **Handoff:** one way of making the initial notes, and entries that carry an owner and a version.

### M5 Agent

- **Build:** tool loop in `src/llm/client.ts`, all tools including `save_snippet`, the code rules and limits, run from the command line (R-7, R-10).
- **Order of work:** `skip` and `add_entry` first; then add the other tools.
- **Verify:**
  - A new chat produces changes or a skip, each with a reason.
  - On the 7 replayed fake chats, each gets its expected action (SPEC section 10).
  - Writes to user entries: 0 across all runs.
  - A stale version, an inexact quote and a delete are each rejected by code, with a test for each.
  - A run stops at the turn or cost limit and says which.
  - A failed run leaves the notes unchanged.
  - Every run's steps are saved.
  - The agent and the rerun of the pipeline both appear in the results table.
- **Handoff:** a saved record of each run's steps, which M6 shows on screen.

### M6 Activity log

- **Build:** cut-off date that can split a chat; activity log screen; entry editing; suggestions; snippets screen; chat view with saving snippets by hand (R-6, R-8, R-9, R-11, R-14).
- **Verify:**
  - Held-back and continued chats run in date order in the browser.
  - Editing an entry marks it yours; a later run only suggests changes to it, and you can accept or dismiss each.
  - Reopening a past run shows its log with no model calls.
  - Every snippet is in one list, opens its chat at that message, and only you can delete it.
  - The results table is rerun with the agent and rerun rows complete.
- **Handoff:** everything the demo shows works in the browser.

### M7 Demo

- **Build:** save only ticked chats on upload (R-2), written results, one failure case, demo video, README.
- **You do:** ask before showing anyone else's export in the video.
- **Verify:**
  - Unticked chats are not in the database and not sent to the model.
  - The README links the video, shows the results table and names one failure.
  - Someone else gets it running from the README alone.
- **Done:** all of the above.

**If behind, cut in this order:**

1. Saving snippets by hand (the agent still saves them)
2. Preferences
3. Live steps in the activity log (show them after each run)
4. `suggest_edit` screen (show suggestions in the activity log)
5. The pipeline's write step (show grouped findings as the notes)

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
| Q4 | Which preferences does M2 build? | M2 | Short or detailed only. Bullets vs. prose is dropped. Notes vs. artifact (concept map, cheatsheet) is deferred until after M6, built from verified entries |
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
