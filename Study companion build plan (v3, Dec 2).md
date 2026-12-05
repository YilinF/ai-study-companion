# Study companion: build plan (v3, Dec 2)

Dec 2, 2026 · @Clarissa

## Pitch and mission

**Recall is an update agent for people who study with AI.** You tell it what you're studying, in your own words. After each study chat, it decides whether anything is worth keeping and updates your notes, snippets and artifacts to match.

One line: *"Tell Recall what you're studying once. It keeps your notes up to date from every AI chat."*

The larger problem is that AI chat is becoming where people learn, but chat is a bad format for keeping knowledge. Each chat is isolated, long chats bury their best points, and nothing gathers what you learned into one place. Recall is the first piece of an assistant layer that sits above your chats and does that work for you.

**Who it's for:** anyone who studies with AI, from DSA interview prep to med school, GMAT and learning ML on the job. This plan uses DSA as the running example.

The build proves three claims:

1. **A plain-language study goal can drive an agent.** "I'm prepping DSA, I struggle with DFS and BFS, separate recursive from stack solutions" becomes topics, pages and rules the agent follows.
2. **The agent decides when an update is worth making.** For each chat it updates, creates or skips, and says why. It never overwrites your edits.
3. **The decisions are measured.** An eval suite scores whether it acted correctly, routed to the right topic and followed your rules.

Out of scope by design: background sync of your chat history. Neither company offers an API for it, and both forbid automated extraction. The MCP connector is how new chats reach Recall instead.

## Product decisions

Track by **study goal** (a prompt), and let the agent turn each goal into topics that grow over time. Everything the agent proposes waits for your approval.

**1. Prompt-based goals, with topics underneath.** A keyword like "DSA" says what to watch but not what to keep or how. A goal prompt carries all three: *"I'm prepping DSA for interviews. I struggle with DFS and BFS. Gather notes and pseudocode with example problems, and separate recursive solutions from stack-based ones."* From it the agent drafts topics (DFS, BFS), artifact specs (a running note per topic; a problem table with problem, approach, recursive or stack, and pseudocode) and rules (keep recursive and stack solutions apart). You confirm once. Onboarding offers starter prompts so nobody faces a blank box.

**2. Topics grow by proposal.** When a chat fits a goal but no topic, such as topological sort under DSA, the agent proposes it: "Add Topological sort? 2 chats cover it." You accept, rename, merge or dismiss.

**3. Snippets are grouped by topic.** A snippet is an exact quote from a chat, with a link to the source chat, the date and an optional note. You save them yourself, and the agent suggests others for approval.

**4. Artifacts are pages built from blocks.** Ask for anything in words; the agent builds a page from blocks the app can display and edit: rich text, table, diagram (Mermaid), image, card list and code. Each request becomes an **artifact spec** on the goal: which blocks, what structure, and style rules such as "highlight time complexity in yellow". Fixed blocks let the agent make small, checkable edits that the evals can test.

**5. You can edit everything; the agent respects your edits.** A section you edit becomes yours, and the agent can only suggest changes there. Elsewhere it writes directly, and every change goes into a change log with undo.

**6. Images come from three places.** Your chats, your own uploads, and an image-generation API (Claude doesn't generate images, so this needs another provider). Generated images often get labels wrong, so each one is tagged "AI-generated, check before relying on it". For structure, like a graph traversal or a pathway, the agent prefers a drawn diagram with exact labels.

## The update agent

The update agent is the product; everything else is how chats get in or how results get shown. It runs once per new chat, and for most chats the right answer is a small edit or nothing at all.

&#91;embedded content: update agent · 3 triggers, 5 steps, 3 outputs\]

**The five steps**

1. **Gate.** Does this chat relate to any goal? A cheap model answers first; if not, it logs "Skipped: not related to any goal".
2. **Route.** Which goal and topics does it touch? Embeddings shortlist, then the model picks. A concept with no topic becomes a topic proposal.
3. **Plan.** Compare what the chat adds with what your pages already say. Choose update, create or skip per page, following the goal's specs and rules.
4. **Act.** Make small edits with the content tools below. In sections you own, write a suggestion instead.
5. **Log.** Save each decision with its reason, the diff, tokens and time. This feeds the activity feed, undo and the evals.

**The agent's content tools.** These are separate from the MCP tools in the next section: MCP tools move information between Claude and Recall, while these write your pages.

| Agent tool | What it does |
| --- | --- |
| Create page | Starts a page for a topic from the goal's artifact spec |
| Write section | Generates or rewrites text from what the chat taught |
| Edit table | Adds or changes rows, columns and cells |
| Draw diagram | Writes or updates a Mermaid diagram |
| Generate image / Attach image | Places a generated image (tagged) or one from the chat or your uploads |
| Add cards / Add code | Adds flashcards, pseudocode or worked solutions |
| Suggest snippet / Propose topic / Suggest edit | Puts a proposal in front of you for approval |

**Harness features worth showing:** strict tool schemas, a step cap and cost budget per run, retries on bad tool input, a trace view per run, and idempotency, so the same chat sent twice never duplicates anything.

## Where the MCP connector fits

The export brings in your past chats; the MCP connector keeps you current. Recall hosts a small MCP server at a public HTTPS address, and you add it to Claude once as a custom connector. Claude can then call these tools in any chat:

| Tool | Direction | When it runs | What it does |
| --- | --- | --- | --- |
| Get study context | Recall to Claude | "What do I already know about BFS?" | Returns your notes and snippets so Claude builds on past chats |
| List goals | Recall to Claude | Claude checks what you track | Lets Claude offer to save when a chat matches a goal |
| Save snippet | Claude to Recall | "Save that explanation" | Stores the exact passage under the right topic |
| Log session | Claude to Recall | "Sync this to Recall" | Sends the session's key content and starts an agent run |

Two limits: Claude sends the key points it writes into the call, not a raw transcript, so include a few logged sessions in the evals. And it's Claude-first: ChatGPT Pro only allows read tools, so ChatGPT history comes in through the export. To make it feel automatic, add one line to a Claude Project's instructions: "When we cover one of my Recall goals, offer to log the session at the end."

## Features

**MVP (this weekend)**

1. **Study goals.** Write a goal prompt or pick a starter. The agent drafts topics, artifact specs and rules, and you confirm them.
2. **Import chats.** Drag in a ChatGPT or Claude export, then tick which chats to process. This is mainly for backfilling your history.
3. **The update agent.** It runs on each new chat as described above, with an activity feed showing every decision and its reason.
4. **Topic pages.** Each topic shows its running note, its custom artifacts built from blocks (text, table, diagram, image, cards, code), and a column of snippets with links back to the source chats.
5. **Snippets.** Save them by highlighting an imported chat or through MCP. Agent-suggested snippets wait for approval. A library view filters by goal, topic and platform.
6. **Editing with ownership.** Edit any note, table, diagram or snippet. Sections you edit become yours, and the agent can only suggest changes there.
7. **Approvals.** Every agent proposal (new topics, suggested snippets, new pages, edits to your sections) shows up as a card to accept or dismiss, in the tab where it belongs.
8. **Claude MCP connector.** Get study context, list goals, save snippet and log session, as described above.

**Future refinements**

- Notion-style page editor: drag blocks, columns, nested pages, slash commands.
- More blocks: charts from data, callouts, math formulas, embedded snippets.
- Image editing, so you can fix a generated image's labels.
- A click-to-capture browser extension and a ChatGPT read-only connector.
- Multi-chat runs ("consolidate this week") and an agent that learns from what you accept or dismiss.
- Goals with exam dates that shift priorities; goal templates you can share.
- Full version history per page.
- Export to Word, PDF, Notion and Anki.

## Dashboard UI

Everything lives in one dashboard with three tabs. AI suggestions appear as cards in the tab they belong to, and nothing the agent proposes takes effect until you accept it.

&#91;embedded content: dashboard wireframe · 3 tabs; highlighted cards wait for approval\]

- **Home.** Prompt intake for a new goal, with starter suggestions. Below it, a goals section with proposal cards, such as "Add topic Topological sort?" or "Start saving snippets for DP?". Each card names the chats the topic appeared in, in small text. An activity feed shows recent decisions and their reasons.
- **Snippets.** Saved snippets grouped by topic, each with its source chat and date. AI-suggested snippets sit in the same list, marked, waiting for approval.
- **Notes and artifacts.** Your pages per topic. New pages and edits the AI suggests for sections you own wait here as cards.

Opening a page shows its blocks stacked top to bottom, with buttons to edit, delete and reorder them.

## Deployment: local first, hosted try-it later

Recommendation: build one codebase that runs locally this weekend, and add a light hosted mode later only if you want it. Use a config flag to switch modes, not two separate apps.

**Local version (the demo, this weekend)**

- Runs with `docker compose up` and the user's own Claude API key, plus an optional image-generation key. You pay nothing when others run it.
- Comes with the seeded DSA goal and the Replay button, which is what the demo video records.
- Full features: export upload, every block type, image generation and the MCP connector.
- **MCP locally:** Claude's custom connectors need a public HTTPS address, so a local server isn't reachable from claude.ai. Two options: run the MCP server locally through Claude Desktop, or expose it with a tunnel such as Cloudflare Tunnel. Document both in the README.

**Hosted try-it version (optional, later)**

- Lives on your portfolio site with no sign-up. It's for a two-minute look, not for real use.
- **Replay costs nothing.** The seeded account is read-only, and Replay plays a recorded run (the saved trace and diffs) instead of calling the model.
- **"Try it with one chat"** is the only live feature. A visitor pastes a single chat (with a size cap), picks a starter goal, and watches one real agent run on a cheap model. Limit it to one run per visitor per day, with a hard daily spending cap, and delete the data after 24 hours.
- Left out: full export upload, image generation and MCP. These stay local-only, which keeps cost and privacy risk low.

**Why this split works:** the local build is the real product and the demo video. The hosted page shows the same UI with recorded runs, so it's cheap to keep online. You can skip the hosted mode entirely and link the repo and video instead; nothing else in the plan depends on it.

## Evaluation

The evals score the update agent's decisions. Write about 40 synthetic DSA chats (plus a few from another subject and some off-topic ones), label the expected outcome for each by hand, and score the agent with one command.

| What is measured | How it's scored |
| --- | --- |
| Gate: act or skip | Accuracy against labels; false updates on off-topic chats |
| Routing | Right goal and topics: precision and recall |
| Topic proposals | Share a labeler would accept; count over-splitting, such as "BFS on grids" as its own topic |
| Spec adherence | An LLM grader checks each edit against the goal's rules, such as "recursive and stack kept apart" |
| Faithfulness | The grader checks new facts and snippets against the source chat; spot-check 20 by hand |
| Edit safety | Never writes into a section you own; never duplicates instead of updating |
| Block choice | Drawn diagram for structure, image only when a picture helps; hand-check generated images |
| Cost and speed | Tokens and seconds per chat |

Run it on two setups, such as Claude Haiku 5.5 against Claude Sonnet 5.5 for the plan step, and put both in the README. Include a few chats sent through Log session, since those arrive summarized.

## Market and constraints

Other tools each do part of this, but none keeps study pages updated across many chats and both platforms, decides when to act, and publishes evals.

| Product | What it does | What it doesn't do |
| --- | --- | --- |
| [ChatGPT flashcards](https://help.openai.com/en/articles/20001533-flashcards-in-chatgpt) and [Study Mode](https://openai.com/index/chatgpt-study-mode/) | Decks and tutoring inside a chat | ChatGPT only; nothing merges across chats |
| [Claude memory and chat search](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context.md) | Remembers topics, finds past chats | Claude only; no study pages |
| [NotebookLM](https://blog.google/technology/google-labs/notebooklm-app-quizzes-flashcards/) | Flashcards and quizzes from uploaded sources | Doesn't read your AI chats |
| [AI Toolbox](https://www.ai-toolbox.co/), [Echoes](https://chromewebstore.google.com/detail/ppnfnillfndkellpbphafglnljdefjph) | Search, folders, export, summaries | No study features |
| [Flashly](https://chromewebstore.google.com/detail/flashly-ai-conversation-t/dhmjopheobobpdpepoieebebgkbgeece), [ChatGPT to Anki](https://chromewebstore.google.com/detail/hdpooobddhbjnfmblknkfhmpcghipbgo) | One chat into one deck | One chat at a time |

**Constraints that shaped scope**

- **No chat-history API, and the terms forbid automated extraction.** OpenAI bars "automatically or programmatically extract\[ing\] data or Output" ([terms](https://www.openai.com/policies/terms-of-use/)); Anthropic bars scraping and "automated or non-human" access without an API key ([terms](https://www.anthropic.com/legal/consumer-terms)). So: exports plus MCP, no background sync.
- **You own your chats** under both terms, so processing your own export is fine.
- **MCP is Claude-first.** Claude allows custom connectors on every plan ([help](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp?rd=1)); ChatGPT Pro is read-only ([help](https://help-lb.openai.com/en/articles/12584461)).
- **Export formats differ.** ChatGPT stores each chat as a tree of branches; Claude's is a flat list. ChatGPT exports include generated images only some of the time ([user reports](https://community.openai.com/t/data-export-does-not-export-images-and-other-files-anymore/1248361)).
- **Privacy.** Study chats can hold personal details: keep data per user, offer delete-everything, and keep the hosted mode on short-lived data.

## Stack recommendation

TypeScript end to end, one Postgres database, one repo.

| Layer | Pick | Why |
| --- | --- | --- |
| Web app and API | Next.js (App Router) | Front end and back end together; deploys to Vercel if you host later |
| Database and vectors | Postgres with pgvector, in Docker locally | Chats, topics, pages and embeddings in one place |
| Background jobs | A job table polled by a worker | Agent runs take seconds to minutes, so keep them off the request path |
| LLM | Claude API: Haiku 5.5 for the gate and grading, Sonnet 5.5 for routing and planning | Cheap bulk work, a stronger model where judgment matters |
| Embeddings | Voyage AI (Claude has no embeddings endpoint) | Free tier covers a demo |
| Images | An image-generation API from another provider; local file storage | Claude doesn't generate images |
| MCP server | The official TypeScript MCP SDK | Runs next to the app; reachable through Claude Desktop or a tunnel |
| UI | Tailwind and shadcn/ui; BlockNote for block pages; Mermaid for diagrams | Polished quickly |
| Evals | A TypeScript script that writes JSON and a Markdown table | One command to reproduce |
| Packaging | Docker Compose with a seed script | One command to run locally |

## Weekend timeline

Saturday builds the pipeline and the agent; Sunday builds what people see. Don't start Sunday until the gate passes. The hosted try-it mode isn't on the weekend plan.

&#91;embedded content: weekend plan · 6 blocks, 1 gate\]

On Friday night, if you can, get API keys, set up the database, and write the DSA goal prompt plus 5 chats by hand. They become the first eval cases too.

**If you fall behind, cut in this order**

1. Agent-suggested snippets; keep manual saving.
2. Image generation; keep uploads and images from chats.
3. Run the evals on one model only.
4. Replace the demo video with a GIF.

Never cut the goal prompt, the activity feed with reasons, the approval cards, the Replay button, Log session over MCP, or the eval table.

## Presentation

Lead with the agent making a decision, not a feature list. A reviewer gives you about 60 seconds.

**README, top to bottom**

1. The one-line pitch and a 20-second GIF of Replay.
2. **Try it:** `docker compose up` with your own API key; the hosted try-it link if you add one later.
3. **Why this exists:** isolated chats, lost information, studying with AI, and the gap in the market.
4. **How the agent decides:** the five steps and one example trace, including a skip.
5. **Evals:** the results table and a one-line takeaway.
6. **Limits and roadmap:** no background sync, and the future refinements list.

**Demo video (2 minutes)**

- 0:00 Three DSA chats about BFS, none of them connected.
- 0:20 Write the goal prompt; the agent drafts topics, a problem table spec and the "recursive and stack apart" rule.
- 0:45 Replay a session: the agent updates the BFS page, proposes Topological sort as a card, skips a tangent, and explains each choice.
- 1:10 Edit a note by hand; the next run suggests a change there instead of overwriting it.
- 1:25 In Claude, ask "what do I already know about BFS?", then "log this session to Recall", and watch the activity feed update.
- 1:45 The evals table, and the mission line.

**Talking points:** why prompt-based goals and how you kept topic growth in check; how the agent decides to do nothing; how it respects your edits; where MCP fits and why you didn't scrape; cost per chat and the Haiku versus Sonnet trade-off.
