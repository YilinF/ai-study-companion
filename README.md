# Study Companion

Keeps notes on what is worth reviewing from your AI study chats, such as mistakes and ideas that clicked. It builds the first notes from your ChatGPT history. After that, an agent reads each new or continued chat and decides what, if anything, to change, without overwriting your edits.

**Status:** early. You can upload a ChatGPT export and choose which chats to use. Notes and the agent are not built yet.

## Run it locally

You need Node 22, pnpm 10, Docker and your own Claude API key.

```bash
pnpm install
cp -n .env.example .env     # then add your ANTHROPIC_API_KEY to .env
pnpm db:up
pnpm db:migrate
pnpm dev                    # http://localhost:3000
pnpm worker                 # in a second terminal
```

On the Upload screen, choose `conversations.json` from your export. `fixtures/chatgpt/conversations.json` is a made-up one to try.

| Command | What it does |
| --- | --- |
| `pnpm db:seed` | Loads three made-up sample chats |
| `pnpm typecheck`, `pnpm test`, `pnpm build` | Checks that need no database |
| `pnpm test:db` | Tests against a separate test database |
| `pnpm llm:check` | One small billed call to each Claude model |
| `pnpm db:down` | Stops the database; your data is kept |

## Your exports

Put each export in its own folder under `exports/`, which git ignores.

| File | What it is |
| --- | --- |
| `exports/<name>/conversations.json` | The export as downloaded |
| `exports/<name>/keep-titles.txt` | Titles of the chats to keep, one per line |
| `exports/<name>/trimmed/conversations.json` | The file to upload, written by `pnpm export:trim <name>` |

## Documents

| Document | What it covers |
| --- | --- |
| [Specification](docs/SPEC.md) | What gets built |
| [Plan](docs/PLAN.md) | Milestones, data, open questions and risks |
