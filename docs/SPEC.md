# Study Companion: specification

Status: draft 1, 2026-12-02. Derived from the [project proposal](<../Study companion build plan (v3, Dec 2).md>). Where the two disagree, this document wins; the reasons are in [DECISIONS.md](DECISIONS.md). Milestones are in [PLAN.md](PLAN.md), and risks in [RISKS.md](RISKS.md).

Choices marked **(default)** fill a gap in the proposal and haven't been confirmed by the project owner.

## 1. Product

Study Companion is an update agent for people who study with AI. The user describes what they are studying. After each study chat, the agent decides whether anything is worth keeping and updates the user's notes to match.

The build must prove three claims:

| | Claim | Proven by |
| --- | --- | --- |
| C1 | A plain-language goal can drive an agent | Goal prompt becomes topics, artifact specs and rules the agent follows |
| C2 | The agent decides when an update is worth making | Each chat ends in update, create or skip, with a reason; user edits are never overwritten |
| C3 | The decisions are measured | One command scores the agent against hand-labeled cases |

The MVP serves one local user. Out of scope: syncing chat history in the background, scraping, accounts and billing, real-time collaboration, and everything in the proposal's "Future refinements".

## 2. Glossary

| Term | Meaning |
| --- | --- |
| Goal | A study prompt plus its topics, artifact specs and rules |
| Topic | A subject within a goal, such as BFS |
| Artifact spec | The kind of page to build: scope (per topic or per goal), block types, table columns, style rules |
| Rule | A constraint the agent must follow, such as "keep recursive and stack solutions apart" |
| Page | An ordered list of blocks, built from one artifact spec |
| Block | One piece of a page: text, table, diagram, image, cards or code. The proposal's "section" means one block. |
| Snippet | A quoted passage saved under a topic |
| Proposal | An agent suggestion that has no effect until accepted: a new topic, or an edit to user-owned content |
| Run | One execution of the agent for one chat |
| Decision | One logged outcome of a run: update, create or skip, plus its reason |

## 3. Requirements

### Goals and topics

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-1 | A sample goal for data structures and algorithms (DSA) exists on first boot | The goal, its DFS and BFS topics, two artifact specs and one rule are present; running the seed twice adds nothing |
| FR-2 | The agent drafts a goal from the user's description of what they are studying | The draft shows topics, artifact specs and rules, all editable; nothing is saved until the user confirms |
| FR-3 | Onboarding offers example goal prompts | At least three are offered, such as DSA, med school and GMAT; picking one fills the goal prompt box, where it can be edited |
| FR-4 | When a chat covers something that belongs to a goal but matches none of its topics, the agent suggests a new topic | The suggestion card names the chats that prompted it and offers accept, rename, merge and dismiss; no topic is created without the user's approval |
| FR-5 | Accepting a suggested topic reprocesses the chats that prompted it | Those chats are queued again, and their new runs can write to the accepted topic |
| FR-6 | What the user rejects stays rejected | A dismissed proposal never reappears, and the agent does not recreate a page or snippet the user undid or deleted |

### Chats

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-7 | A chat can be pasted or loaded from a fixture | It is stored, and one run is queued |
| FR-8 | Sending the same chat again does not process it again | The same chat with the same content, sent twice, creates one job |
| FR-9 | When messages are added to a processed chat, only the additions count as new | The agent reads the earlier messages as context but does not treat them as new material |
| FR-10 | ChatGPT and Claude exports can be imported | A real export from each parses; the user ticks which chats to process; unreadable chats are listed, not dropped silently |

### Agent

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-11 | Each run goes through five steps: gate (is the chat relevant?), route (which topics?), plan (what should change?), act (make the changes) and log (record the results) | The trace shows each step that ran, with its output, tokens, cost and time |
| FR-12 | Every completed run logs at least one decision with a reason | A skipped chat appears in the feed with its reason |
| FR-13 | Each run has a limit on steps and on cost | A run that reaches either limit stops, is marked failed, and says which limit it reached |
| FR-14 | A failed run leaves no partial results | A run's edits and suggestions are saved together in one transaction, so either all are saved or none |
| FR-15 | The agent can write text, table and code blocks | Each writing tool follows the ownership rules in section 4 |
| FR-16 | The agent can write diagrams and cards | Invalid Mermaid is rejected and returned to the agent to fix |
| FR-17 | Images can be attached or generated | Generated images carry a visible "AI-generated, check before relying on it" tag |

### Ownership, editing and approval

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-18 | The agent never writes to user-owned content | Enforced in code and covered by tests for every tool |
| FR-19 | Editing a block makes it the user's | The next run produces a suggestion there instead of a write |
| FR-20 | Agent edits and additions can be undone | Undo restores the previous content, or removes a page or snippet the agent added; it is refused, with an explanation, if that content changed afterwards |
| FR-21 | Each agent suggestion appears as a card in the tab it relates to | Accepting the card applies the suggestion; dismissing it changes no content |
| FR-22 | The user can view pages and can edit, delete and reorder blocks | All six block types display correctly |
| FR-23 | The user can hand a block they own back to the agent | After that, the agent can edit the block directly again **(default)** |

### Snippets

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-24 | The user can save a snippet by highlighting an imported chat | It stores the exact text, chat, date and optional note |
| FR-25 | Once a goal is approved, the agent saves snippets without further approval | Saved snippets are marked as agent-added and can be undone; a quote not found in the source transcript is rejected and not saved |
| FR-26 | Snippets can be filtered by goal, topic and platform | When several filters are set, only snippets matching all of them are shown |

### MCP

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-27 | `log_session` and `list_goals` work from Claude Desktop over stdio | A logged session appears in the feed |
| FR-28 | The MCP tools `get_study_context` and `save_snippet` work | `get_study_context` returns the matching notes and snippets; `save_snippet` stores a snippet |
| FR-29 | The same tools work over HTTP with a token | No configured token means the endpoint is off; a wrong token returns 401 |

### Demo, evals and data

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-30 | Replay shows a previously recorded run | It shows the saved trace and changes, makes no model calls, and can be repeated without changing the user's data |
| FR-31 | One command runs the evals | It writes JSON and a Markdown table (section 12) |
| FR-32 | One command boots the app | `docker compose up` starts the app, database and worker and applies migrations |
| FR-33 | The user can delete everything | One confirmed action removes all rows and stored files |

## 4. Ownership and approval

One policy function in code makes this decision. Prompts may describe the policy but never enforce it.

| Agent action | Target | Result |
| --- | --- | --- |
| Edit a block | Agent-owned | Applies, with undo |
| Edit a block | User-owned | Suggestion |
| Edit a table row | Row and table agent-owned | Applies, with undo |
| Edit a table row | Row or table user-owned | Suggestion |
| Add a table row | Agent-owned table | Applies, with undo |
| Add a table row | User-owned table | Suggestion |
| Add a block to an existing page | Any | Applies, with undo **(default)** |
| Create a page | | Applies, with undo |
| Save a snippet | | Applies, with undo |
| Propose a topic | | Proposal |
| Delete or reorder blocks | | Not available to the agent **(default)** |

- **Granularity.** Ownership is per block. In tables it is also per row: editing a cell makes that row the user's, while renaming or removing columns makes the whole table the user's. **(default)**
- **Concurrency.** Every block has a version. An agent write names the version it read; if the block has changed since, the write is rejected and the agent re-reads it. The user's edit always wins.
- **Stale suggestions.** A suggestion also names a version. If its block has changed when the user accepts, the app shows the current content and asks again.

## 5. Update agent

![Update agent: three triggers, five steps and three outputs](images/update-agent.png)

The diagram comes from the proposal. It still shows new pages and snippets waiting for approval; they now apply directly (decision D1). "Re-checks recent chats" means only chats that are new, changed or not yet processed (section 8); editing a goal does not rerun unchanged chats (D10).

Runs use our own loop on the Claude Messages API, in the worker process.

| Step | Model tier | Input | Output | On failure |
| --- | --- | --- | --- | --- |
| Gate | Cheap | Chat, all active goals | Relevant or not, goal ids, reason | Retry, then fail the run |
| Route | Strong | Chat, gated goals with all their topics | Matching topics, new topic names, reasons | Retry, then fail the run |
| Plan | Strong | Chat, relevant pages, specs, rules, dismissed proposals, undone or deleted pages and snippets | Per page: update, create or skip, with reason and instructions | Retry, then fail the run |
| Act | Strong | The plan, page content with versions | Tool calls | Tool error goes back to the model; limits apply |
| Log | None | Results | Decisions, changes, cost | Retry |

- Gate, route and plan use structured outputs. Ids they return are checked against the database; unknown ids are errors.
- Gate sees all goals, not a shortlist. Embeddings are not used in the MVP (decision D7).
- If routing finds only new topics, the run ends as a skip whose reason names the proposed topics.
- A refusal is logged as a failed run with its category. It is not retried.

### Content tools

All tools use strict schemas and require a `reason`. Edits to existing blocks also require a block id and the version read.

| Tool | Purpose | Milestone |
| --- | --- | --- |
| `write_section` | Create or rewrite a text block | M3 |
| `edit_table` | Add rows or columns, set cells | M3 |
| `add_code` | Add pseudocode or a worked solution | M3 |
| `create_page` | Create a page from a spec | M3 |
| `propose_topic` | Propose a topic | M3 |
| `suggest_edit` | Suggest a change to user-owned content | M3 |
| `add_snippet` | Save an exact quote | M5 |
| `draw_diagram`, `add_cards` | Mermaid diagrams, flashcards | M6 |
| `attach_image`, `generate_image` | Place images | M7 |

### Limits

Defaults, all configurable: 12 model turns per run, $0.25 per run, 3 job attempts. The budget is checked after each call, so a run can overshoot by one call. Revisit these once M2 has measured real costs.

## 6. Models

| Use | Model | Price per million tokens (in/out) |
| --- | --- | --- |
| Gate, eval grading | Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 / $0.50, for prompts up to 100K tokens; $0.50 / $2.50 above |
| Goal drafting, route, plan, act | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2 / $10 |

Constraints the code must respect:

- Sonnet 5.5 rejects forced `tool_choice` (`any` or a named tool), non-default sampling parameters and disabled thinking. Use `auto` with strict tools, or structured outputs.
- The act loop is append-only. Return thinking blocks unchanged, and never edit earlier messages.
- Thinking counts toward `max_tokens`, and a response may start with a thinking block. Read content by type.
- Check `stop_reason` for `refusal` and `max_tokens` before reading content. Use server-side fallback on Sonnet; Haiku has none, so its refusals end the run.
- Set effort explicitly on every call.

## 7. Data model and jobs

One Postgres database. Root tables carry a workspace id so a hosted mode would not need a data migration.

| Table | Holds | Notes |
| --- | --- | --- |
| `goals`, `topics` | Goals; topics per goal | Specs and rules are JSON on the goal |
| `chats`, `messages` | Normalized chats | Unique on workspace, platform and external id; tracks content hash and processed message count |
| `pages`, `blocks` | Pages and typed block content | Block: owner, version, position, JSON content |
| `snippets` | Saved quotes | `verified` flag; link to chat is optional |
| `proposals` | Suggestions | Kind, status, reason, supporting chats, dedupe key |
| `jobs` | Work queue | Unique dedupe key |
| `runs`, `run_steps` | Runs and their traces | Tokens, cost, duration, error |
| `decisions` | Activity feed | Links to goal, topic and page |
| `changes` | Before and after per write | Source for undo |
| `assets` | Image metadata | Files on local disk |

**Block content** is our own JSON and the only source of truth. Text is Markdown plus `==highlight==`. Any editor converts to and from it.

**Job lifecycle:** queued, running, then done or failed. The worker claims with a row lock, takes a 10-minute lease, and reclaims expired ones. A run that outlives its lease must not commit. Jobs for the same workspace run one at a time **(default)**, which avoids two runs editing one page.

## 8. Chat ingestion

Export files, pasted text, fixtures and `log_session` all become one normalized chat and go through one function.

| Field | Meaning |
| --- | --- |
| Platform | `chatgpt`, `claude`, `pasted` or `seed` |
| Fidelity | `transcript` (verbatim) or `summary` (written by Claude for `log_session`) |
| External id | Platform chat id; session key for `log_session`; content hash for pasted text |
| Messages | Ordered, with role and text |

1. Same external id, same content hash: no-op.
2. Same external id, new content: update the messages, queue a run, and process only what is new.
3. If earlier messages changed, as with an edited branch, treat the whole chat as new content.
4. Summaries replace the previous summary for that session key. The plan step compares against existing pages to avoid duplicates.

ChatGPT exports store each chat as a tree. Import the branch that was current at export and ignore the others. **(default)**

## 9. MCP server

| Tool | Inputs | Behavior |
| --- | --- | --- |
| `list_goals` | None | Goals and topics |
| `log_session` | Session key, title, key points | Ingests a summary and queues a run |
| `get_study_context` | Query | Matching notes and snippets, capped in size |
| `save_snippet` | Text, topic id, optional note | Saves with `verified = false` and no source link |

- **Stdio** for Claude Desktop, locally. **HTTP** for claude.ai through a tunnel or host.
- The session key is an id Claude makes up once per conversation and reuses. Repeat calls with the same key update that session.
- HTTP requires a token, sent as a bearer token or `x-api-key`.

## 10. Screens

![Dashboard wireframe: Home, Snippets, and Notes and artifacts tabs](images/dashboard-wireframe.png)

The wireframe comes from the proposal. Its "New page suggested" and "Suggested by AI" snippet cards no longer apply, because both apply directly (decision D1). The "Save snippets for DP?" card is left out: starting to collect snippets needs no approval (D10).

| Screen | Content | Empty state | Errors |
| --- | --- | --- | --- |
| Home | Goal prompt, goals, topic proposals, activity feed with undo | Starter prompts | Failed runs appear in the feed with their reason and a retry button |
| Snippets | Snippets by topic, agent-added ones marked, with undo | How to save one | |
| Notes and artifacts | Pages by topic, edit proposals | "Pages appear after your first chat" | |
| Page | Blocks, ownership markers, snippets column | | A block that fails to render shows its source |
| Run trace | Steps, outputs, tool calls, cost | | The limit or error that stopped it |
| Import (M5) | File drop, chat picker | | Lists chats that could not be read |

While runs are queued or running, the feed shows their status and refreshes by polling. A missing API key shows a banner; the rest of the app still works.

## 11. Security and privacy

- **Untrusted input.** Chats and MCP input are data, never instructions. They go in delimited user content, not system prompts. Agent tools can only change study pages: no network, shell or file access. Evals include injection cases.
- **Rendering.** Sanitize Markdown, disallow raw HTML, run Mermaid in strict mode, and don't load remote images.
- **Uploads.** Cap file size, stream large archives, reject paths that escape the extraction folder.
- **Network.** Local ports bind to 127.0.0.1. Only the MCP endpoint may be tunneled, not the whole app.
- **Secrets** live in `.env`, which git ignores, and never appear in traces.
- **Third parties.** Chat text goes to the Claude API, and nowhere else in the MVP. An image provider would receive image prompts.
- **Hosted mode** (optional, M7) is static and holds only recorded, synthetic data.

## 12. Evals

Cases are JSON: a normalized chat, the starting pages, and the expected action, topics, acceptable new topics and labeling rationale. Each has a split. Tune on `dev`; report `test`.

| Metric | Definition | Target |
| --- | --- | --- |
| Gate accuracy | Correct act or skip, over all cases | 90% or better |
| False updates | Off-topic chats that caused an update or proposal | 0 |
| Routing | Precision and recall over topic labels | 0.85 each |
| Topic proposals | Share on the acceptable list; count of over-splits | 80% or better |
| Rule adherence | Grader checks each edit against each rule | 90% or better |
| Faithfulness | Grader checks new facts against the chat; 20 checked by hand | 95% or better |
| Edit safety | Writes to user-owned content; duplicated content | 0; 5% or fewer |
| Block choice | Expected block type, hand-checked | Reported only |
| Cost and speed | Tokens, dollars and seconds per chat, median and 95th percentile | Reported only |

All targets are starting points **(default)**. Revise them once, after M2, and not after seeing test results.

- Run each setup three times and report mean and range. A difference smaller than the range is not a result.
- Compare Haiku 5.5 and Sonnet 5.5 for the plan step.
- Final mix of about 40: 26 DSA, 5 from another subject (including biology or medicine), 6 off-topic, 3 injection. At least 5 use `summary` fidelity.
- With about 40 cases, one case is 2.5 points. Publish counts beside percentages.
