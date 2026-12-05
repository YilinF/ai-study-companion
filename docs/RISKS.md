# Risks, blockers and open questions

Last reviewed 2026-12-02. Nothing found makes the project unbuildable. The proposal's original weekend schedule was the closest to a blocker, and it has been replaced.

Severity: **High** can break a claim or a milestone; **Medium** costs time or quality; **Low** is housekeeping.

| ID | Risk | Severity | Blocks | Status |
| --- | --- | --- | --- | --- |
| R-1 | Claude cannot reach localhost | High | M4, M6 | Plan set; verify in M0 |
| R-2 | `log_session` has no stable id | High | M4 | Mitigated; some risk remains |
| R-3 | Weekend scope | High | M4 | Rescheduled |
| R-4 | Export formats are undocumented | High | M5 | Needs Q1 |
| R-5 | Content lost while a topic is pending | High | M3 | Designed |
| R-6 | MCP snippets can't be verified or linked | Medium | M6 | Accepted |
| R-7 | BlockNote round trip | Medium | M5 | Trial in M5 |
| R-8 | Model refusals | Medium | M2 | Designed |
| R-9 | Eval validity | Medium | M6 | Mitigated |
| R-10 | Prompt injection through chats | Medium | M3 | Designed |
| R-11 | Missing proposal content | Medium | | Resolved |
| R-12 | Unknown cost per chat | Medium | M2 | Measure in M2 |
| R-13 | Local tooling | Low | M0 | Versions chosen |
| R-14 | Name, license and market table | Low | M7 | Partly resolved |

## Details

**R-1: Claude cannot reach localhost.** Custom connectors connect from Anthropic's cloud on every client, including Claude Desktop, and need a publicly reachable server on port 443 ([help](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)). The plan is stdio in Claude Desktop for M4 and a tunnel for M6. Local stdio support was not confirmed in current documentation, so M0 tests it. An unauthenticated tunnel would let anyone read and write the notes, so the HTTP endpoint stays off without a token; connectors can send fixed request headers. The same page lists Free plan support with one custom connector, but another Anthropic page reportedly disagrees.

**R-2: `log_session` has no stable id.** Claude writes a new summary each time, so hashing can't detect repeats. Claude supplies a session key and reuses it. It may forget the key, especially in a long chat. The plan step, which compares against existing pages, is the second defense, and evals include repeated sessions.

**R-3: Weekend scope.** Eight features, an agent, about 40 hand-labeled chats, a README and a video do not fit in two days. The weekend now covers M1 to M4.

**R-4: Export formats.** Neither format was confirmed from documentation, and formats can change without notice. Parsers wait for real files, tolerate unknown fields and report unreadable chats. The proposal also notes that ChatGPT exports don't always include images.

**R-5: Pending topics.** The proposal doesn't say what happens to a chat's content while its topic waits for approval. Proposals record their chats, and accepting one re-queues them. Dismissals are remembered.

**R-6: MCP snippets.** Claude sends text but no transcript or chat URL, so "exact quote with a link" cannot hold. These snippets are marked unverified and have no link.

**R-7: BlockNote.** If its Markdown conversion loses detail, small checkable edits stop being small. Our own format is the source of truth, and BlockNote must pass a trial. Core is reported to be MPL-2.0 (confirm upstream); the `xl-*` packages are GPL-3.0 or commercial, so avoid them.

**R-8: Refusals.** Safety classifiers can decline a request. Sonnet 5.5's categories include biology, which matters for medical students. Sonnet has server-side fallback; Haiku has none. Refusals fail visibly, and evals include medical cases.

**R-9: Eval validity.** One person writes and labels the cases, and a Claude model grades Claude. Mitigations are a held-out split, repeated runs, 20 hand checks and published counts. If possible, have a second person label 10 cases.

**R-10: Prompt injection.** An imported chat can contain instructions aimed at the agent. Tools can only write study pages and snippets and make proposals, the policy is in code, output is sanitized, and evals include injection cases.

**R-11: Missing proposal content.** Three diagrams did not survive export. The agent flow and dashboard wireframe were supplied on 2026-12-05 and are shown in SPEC sections 5 and 10. The weekend plan was dropped as out of date; the M2 exit criteria replace its Saturday gate.

**R-12: Cost.** Token use per chat is unmeasured. The $0.25 run budget is a guess, and M2 replaces it. Prompts over 100K tokens cost five times more on Haiku.

**R-13: Tooling.** npm 10.9.2 crashed while installing the dev dependencies, and pnpm 10.12.4 worked. The machine has Node 23, which is not an LTS line; use 22. TypeScript 7 is outside the range accepted by `eslint-config-next` 16.5's `typescript-eslint` dependency (below 6.1), so pin 5.9.

**R-14: Publishing.** "Recall" is already an AI knowledge product (getrecall.ai) with summaries, automatic organization and quizzes. The project is now Study Companion, but that name is descriptive and hard to search for. The proposal's market table omits getrecall.ai. The license was deleted in commit `d64a63d`, and without one others have no permission to reuse the code.

## Open questions

| ID | Question | Needed by | Until answered |
| --- | --- | --- | --- |
| Q1 | Can you supply a small real export from ChatGPT and from Claude? | M5 | Paste and fixtures only |
| Q3 | Which image provider, if any? | M7 | No generation |
| Q4 | Is anyone else building this? | M0 | Plan assumes one person |
| Q5 | Which license? (MIT is the usual choice for a portfolio project) | M7 | None |
| Q6 | Are the choices marked **(default)** in SPEC right, especially row ownership and no agent deletes? | M3 | Defaults stand |
