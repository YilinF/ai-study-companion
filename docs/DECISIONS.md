# Decision log

Newest entries go at the bottom. To reverse a decision, add a new entry that names the old one.

| ID | Date | Decision | Made by |
| --- | --- | --- | --- |
| D1 | 2026-12-05 | Notes, artifacts and snippets apply directly with undo; new topics and edits to user-owned content need approval | Owner |
| D2 | 2026-12-02 | Core this weekend, the rest by about Dec 20 | Owner |
| D3 | 2026-12-02 | The name is Study Companion | Owner |
| D4 | 2026-12-02 | Remove the early scaffold; rebuild it as M0 | Owner |
| D5 | 2026-12-02 | Local first; static Replay for hosting; a VPS only if live hosting is needed | Recommended |
| D6 | 2026-12-02 | Haiku 5.5 and Sonnet 5.5 on our own Messages API loop | Proposal |
| D7 | 2026-12-02 | No embeddings in the MVP | Recommended |
| D8 | 2026-12-02 | Our own block format; BlockNote only after a trial | Recommended |
| D9 | 2026-12-02 | Chats enter through one ingest function | Recommended |
| D10 | 2026-12-05 | Only new, changed or unprocessed chats are run; no approval to start collecting snippets | Owner |
| D11 | 2026-12-05 | Build a one-weekend MVP first, defined in MVP.md: one-time ChatGPT import, note and problem table, view and delete, Postgres in Docker | Owner |
| D12 | 2026-12-05 | The MVP runs locally but is designed so it can be hosted later | Owner |

**D1.** The proposal said both that nothing takes effect until accepted and that the agent writes directly outside user-owned sections. Approving every edit would leave pages out of date until the user clicks, which weakens the product's main claim. So once a goal is approved, the notes, artifacts and snippets the agent generates apply directly. New topics and edits to user-owned content still wait. This departs from the proposal, which made new pages and suggested snippets wait for approval. Revised on 2026-12-05.

**D4.** Scaffolding was not part of the revised request. The versions that worked are recorded in RISKS.md, R-13.

**D5: Hosting.** The owner wants whatever makes economic sense.

| Option | Cost | Fits |
| --- | --- | --- |
| Local Docker Compose | $0 | Development, the demo, real use |
| Static Replay on a free static host | $0 | Portfolio page |
| One small VPS running the same Compose file | Hetzner lists from EUR 5.49/month before VAT (2026-12-02; confirm size and region) | Live runs, always-on MCP |
| Vercel Hobby with an external database | $0 to start | Static Replay only: functions stop at [300 seconds](https://vercel.com/docs/plans/hobby) and a polling worker doesn't fit |
| Managed app platform with Postgres | Third-party estimates from about $13/month, some much higher | Avoiding server upkeep |

Local costs nothing, and a static Replay covers the portfolio. A VPS is the cheapest always-on option found, but the owner would maintain it. Model usage is extra whenever runs are live.

**D6.** The proposal names these models, and the harness (tool schemas, limits, traces) is part of what the project demonstrates. The eval suite decides whether the plan step can move to Haiku.

**D7.** Voyage would add a second required API key, against the proposal's promise of running on the user's own Claude key. A goal has few topics at this scale, so the full list fits in the prompt. Revisit when a goal's topics no longer fit comfortably or routing recall drops. Use the pgvector Postgres image from the start so adding vectors later is only a migration.

**D8.** Small, checkable edits need a stable format that does not depend on an editor. See R-7.

**D9.** Idempotency rules live in one place whichever way a chat arrives.

**D10.** The proposal's diagrams show a goal edit re-checking recent chats, and a card asking whether to start saving snippets for a subject. Re-checking means picking up chats that are new, have changed or have not been processed, which the ingestion rules already cover. A chat that was processed and has not changed stays as it is, even after a goal edit. The card is dropped.

**D11.** The full plan is too large for a first version. The MVP takes the place of D2's weekend scope and leaves MCP, incremental updates, ownership, Replay and hosting for later. The weekend is not dated.

**D12.** What this means in practice is listed in MVP.md, section 7.
