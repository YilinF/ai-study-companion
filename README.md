# Study Companion

An update agent for people who study with AI. Tell it what you're studying once, and it keeps your notes up to date from your AI chats: it decides what is worth keeping, explains why, and never overwrites your edits.

**Status:** the MVP is scaffolded. The screens, database, worker and Claude client are in place; upload and generation are not built yet.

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

| Command | What it does |
| --- | --- |
| `pnpm db:seed` | Loads three made-up sample chats |
| `pnpm typecheck`, `pnpm test`, `pnpm build` | Checks that need no database |
| `pnpm test:db` | Tests against a separate test database |
| `pnpm llm:check` | One small billed call to each Claude model |
| `pnpm db:down` | Stops the database; your data is kept |

## Documents

| Document | What it covers |
| --- | --- |
| [MVP](docs/MVP.md) | The one-weekend version: scope, screens, scaffolding and plan. Start here. |
| [Specification](docs/SPEC.md) | What to build, with numbered requirements |
| [Plan](docs/PLAN.md) | Milestones, exit criteria and what to cut first |
| [Risks](docs/RISKS.md) | Blockers, risks and open questions |
| [Decisions](docs/DECISIONS.md) | What was decided and why, including hosting |
| [Original proposal](<Study companion build plan (v3, Dec 2).md>) | The pitch and background. Uses the earlier name, Recall. |
