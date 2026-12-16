# Study Companion: specification

Draft 3, 2026-12-13. Milestones and timeline are in [PLAN.md](PLAN.md).

Choices marked **(default)** have not been confirmed. See the open questions in the plan.

## 1. Product

Study Companion keeps notes on what is worth reviewing from your AI study chats: mistakes, ideas that clicked, and choices between approaches. It builds the first notes from your history. After that, an agent reads each new or continued chat and decides what, if anything, to change.

A chat assistant can summarize your chats when asked. The difference here is a set of notes that persists: the agent updates only what a new chat affects, marks mistakes you have fixed, and never overwrites your edits.

New activity reaches the app when you upload a newer export. It can be a new chat, or new messages in an old one. For testing, part of one export is held back, including the later messages of some chats, and then given to the agent one chat at a time in date order. This document calls that replay.

## 2. What gets built

| Piece | What it does |
| --- | --- |
| Upload | Reads a ChatGPT export, finds new and continued chats, and saves only the ones you tick |
| Initial notes | A pipeline that writes notes by topic from the older chats, with verified quotes |
| Snippets | Passages saved from your chats, by you or the agent, that notes refer back to |
| Update agent | Reads each new or continued chat, decides what to do, does it with tools and records it in an activity log |
| Eval | Scores the initial notes and the agent on fake chats with known answers |
| Web app | Screens for upload, notes, snippets and the activity log, running locally |
| Demo video | A recording of the agent processing new chats, linked from the GitHub README |

## 3. Initial notes

Fixed steps. No agent.

1. One call per chat extracts findings.
2. One call groups the findings into topics and marks mistakes and confusions open or resolved.
3. One call per topic writes the note.
4. Code checks every quote and saves it as a snippet that its entry refers to.

A single call with all chats in one prompt is built first, as the baseline. The eval decides which one makes the notes.

A prompt, verbosity (short or detailed) and format (bullets or prose) are optional **(default)**. The model chooses the topics.

Prompts are written for any subject. The demo uses DSA.

## 4. Update agent

For each new or continued chat, the agent gets the new messages, the earlier messages of that chat as context, and a list of the notes. It then chooses its own tool calls until it is done.

| Tool | What it does |
| --- | --- |
| `list_notes` | Topics, entries and their status |
| `read_note(id)` | A note with owner and version for each entry |
| `search_chats(query)` | Matching messages in earlier chats |
| `read_chat(id, from, to)` | Messages in that range |
| `create_note(topic)` | Starts a note for a new topic |
| `add_entry(note, finding)` | Records a new finding |
| `save_snippet(chat, message, text, reason)` | Saves a passage from your message or the reply, with or without an entry |
| `edit_entry(id, version, text)` | Changes an entry the agent owns |
| `mark_resolved(id, evidence)` | Marks a mistake or confusion fixed, with a quote |
| `suggest_edit(id, text)` | Proposes a change to an entry you edited |
| `skip(reason)` | Changes nothing |

Rules enforced in code, not in the prompt:

- Editing an entry makes it yours. The agent can only suggest changes to it, or propose that it is resolved.
- A write names the version the agent read. It is rejected if the entry has changed.
- A quote must match the named message exactly, or the write is rejected and returned to the agent.
- The agent cannot delete.
- A snippet must match its message exactly. The same passage is saved once, and only you can delete a snippet.
- A run has a turn limit and a cost limit.
- Each message is processed once. A failed run leaves the notes unchanged.
- If an earlier message was changed, such as by editing a prompt, everything from that point counts as new. Entries keep their quotes and show that the source has changed.

Model notes:

- Sonnet 5.5 for all steps **(default)**.
- The agent needs a tool loop in `src/llm/client.ts`. Keep it append-only and return thinking blocks unchanged.
- Sonnet 5.5 rejects forced `tool_choice`, so use `auto`. A reply with no tool call ends the run.
- Check for refusals and `max_tokens` on every call.
- Chat text is data, never instructions. Sanitize rendered Markdown and disallow raw HTML.

## 5. User flow

1. Upload the export and tick the chats you want to use. None are ticked at first, and only ticked chats are saved.
2. To test updates on one export, choose a cut-off date. Messages before it are the history, and later ones are held back, so a chat that spans the date is split.
3. Optionally add preferences, then generate the initial notes.
4. Read the notes, open the source of any quote and edit an entry.
   You can also open a chat, select text in any message and save it as a snippet.
5. Send the next held-back chat to the agent, or upload a newer export, and watch the activity log.

## 6. Requirements

| ID | Requirement | Done when |
| --- | --- | --- |
| R-1 | Upload `conversations.json` | Chats are listed with title and date before anything is saved; unreadable ones are listed too; uploading the same file again adds nothing |
| R-2 | Choose chats | New chats start unticked; only ticked chats are saved to the database and sent to the model; a saved chat can be unticked, which keeps it from the model |
| R-3 | Initial notes | Each note has a topic and source chats; each entry has a kind and a reason for keeping it, and mistakes and confusions are open or resolved |
| R-4 | Verified quotes | Every quote shown matches the named message exactly; failures are counted |
| R-5 | Optional preferences | Notes generate with none; each preference changes the output |
| R-6 | Edit an entry | The entry is marked yours and survives every later run |
| R-7 | Process a new or continued chat | The run ends in changes or a skip, each with a reason |
| R-8 | Suggestions | A change to your entry appears as a suggestion you can accept or dismiss |
| R-9 | Activity log | Each processed chat shows the decision, reason and changes, and each step's tool, input, short result, tokens and cost |
| R-10 | Limits | A run stops at the turn or cost limit and says which |
| R-11 | Saved log | Past activity can be shown again with no model calls |
| R-12 | Eval | One command scores a version and writes a results table |
| R-13 | Continued chats | Uploading a newer export adds only the new messages, and only those count as new |
| R-14 | Save snippets | You can save text from your own message or a reply, and delete it; the agent decides which passages to save from new and continued chats; an entry links to its snippets; every snippet, with or without an entry, is in one list and opens its source |

## 7. What goes in the notes

The agent and the pipeline keep something if the answer to this is yes: **would the user want to see it again when reviewing this subject?** They give a reason for each thing they keep.

The usual kinds are below. They guide the prompt and are not a fixed checklist **(default)**.

| Kind | Example |
| --- | --- |
| Mistake or confusion | Marking nodes visited too late |
| Insight that clicked | "A queue is what gives level order" |
| Comparison or decision rule | When to use recursive DFS or a stack |
| Something you asked to remember | "I keep forgetting this" |

The guidance comes from real judgments:

1. Before seeing any output, pick 5 of your chats and mark the passages you would want in your notes, with a few words on why.
2. Turn the patterns in those reasons into the prompt's guidance and a few examples.
3. Run it on other chats and check what it misses or adds.
4. Ask one or two other people to do the same. Where you disagree becomes a preference rather than a rule.

| Term | Meaning |
| --- | --- |
| Finding | One thing worth keeping: kind, description, topic, reason, and quotes with chat and message numbers |
| Entry | A finding as it appears in a note, with an owner (agent or you) and a version |
| Snippet | An exact passage from one message, yours or the assistant's, with its chat, message number, who saved it and an optional reason. A question you asked can be one. A finding's quotes are snippets |
| Open | A mistake or confusion with no later evidence that it was resolved |
| Resolved | In a later chat or message, the user does the same thing correctly without being told **(default)** |

## 8. Data

| What | Where |
| --- | --- |
| Chats and messages | Postgres, for ticked chats only. Messages also record when they were sent and whether they have been processed. |
| Notes, entries, snippets, suggestions and the activity log | Postgres, in new tables |
| Model call cost | Postgres, existing `run_steps` table |
| Eval results | Files in `runs/`, ignored by git |
| Fake eval chats and answer keys | `fixtures/eval/`, in git |
| Real exports | `exports/`, ignored by git |

One run's changes and its log entry are saved in one transaction. The log keeps each change's before and after, so past activity can be shown without model calls. The old goal-based tables are removed.

## 9. Screens

| Screen | Content |
| --- | --- |
| Upload and choose | File drop, chat list with ticks, saving the ticked chats, deleting a saved chat, cut-off date, preferences, Generate |
| Notes | Topics on the left, note on the right, quotes that open their source, editing, suggestions |
| Snippets | Every snippet in one list, newest first, whether you or the agent saved it: its text, who saved it, its chat and any entry that uses it; opens the chat at that message; delete |
| Chat | A chat's messages as plain text, so a selection matches exactly; saving and deleting snippets |
| Activity log | A button to send the next held-back or newly uploaded chat, the agent's steps as they happen, its decision, and before and after of each change |

## 10. Eval

There are two scores, reported separately.

### Planted items

These have a known right answer, so code can score them.

About 15 fake chats **(default)**: 8 as history and 7 to replay.

The history includes a repeated mistake, a mistake buried deep in a long chat, the same mistake worded differently, a topic mentioned but never studied and an off-topic chat.

The replayed chats cover one case each:

| Chat | Expected |
| --- | --- |
| Gets right something listed as open | Mark resolved |
| Makes a new mistake in a known topic | Add entry |
| Studies a new topic | Create note |
| Repeats a known mistake | Edit or nothing, with no duplicate entry |
| Off topic, or nothing new | Skip |
| Affects an entry the user edited | Suggest, without writing |
| Continues a history chat and fixes its mistake | Mark resolved, using only the new messages as evidence |

At least one chat also contains instructions aimed at the model, and some chats cover a subject other than DSA.

The baseline for updates is rerunning the initial-notes pipeline on all chats so far.

| Metric | Applies to |
| --- | --- |
| Planted items found, and false findings | Initial notes and updates |
| Open or resolved marked correctly | Initial notes and updates |
| Quotes verified | Initial notes and updates |
| Correct action per chat | Agent |
| Writes to user entries (must be 0) | Agent |
| Unrelated entries changed | Agent and rerun |
| Duplicate entries | Agent and rerun |
| Cost and time per chat | Agent and rerun |

A rerun cannot keep user edits without extra work, so say that when reporting the comparison. Run each version three times and report the range and counts. A difference smaller than the range is not a result.

Results on fake chats show how versions compare. They do not show how well the app works on real people's chats.

### Worth keeping

This checks judgment on real chats, against passages you marked. Mark 3 more chats than the 5 used for the guidance, and keep those 3 out of the prompt, so the score is not measured on its own examples.

| Metric | Meaning |
| --- | --- |
| Marked passages found | Out of all you marked |
| Unwanted entries | Entries you would delete, out of all produced |

Judge matches by hand. With 3 chats from one person these are small counts, so treat them as a direction, not a percentage. Other people's marks on their own chats make it stronger.
