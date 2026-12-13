"use client";

import { useOptimistic, useTransition } from "react";
import { setSelected } from "@/app/actions";
import type { ListedChat } from "@/ingest/list";

export function ChatList({ chats }: { chats: ListedChat[] }) {
  const [, startTransition] = useTransition();
  const [shown, tick] = useOptimistic(chats, (current, change: { ids: string[]; selected: boolean }) =>
    current.map((c) => (change.ids.includes(c.id) ? { ...c, selected: change.selected } : c)));

  const readable = shown.filter((c) => !c.readError);
  const ticked = readable.filter((c) => c.selected).length;
  const save = (ids: string[], selected: boolean) =>
    startTransition(async () => {
      tick({ ids, selected });
      await setSelected(ids, selected);
    });
  const all = (selected: boolean) => save(readable.map((c) => c.id), selected);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p>
          {ticked} of {readable.length} readable chats ticked. Only ticked chats are sent to the model.
        </p>
        <p className="flex gap-3">
          <button type="button" className="underline" onClick={() => all(true)}>Tick all</button>
          <button type="button" className="underline" onClick={() => all(false)}>Untick all</button>
        </p>
      </div>
      <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
        {shown.map((chat) => (
          <li key={chat.id}>
            <label className="flex items-start gap-3 px-3 py-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={!chat.readError && chat.selected}
                disabled={Boolean(chat.readError)}
                onChange={(e) => save([chat.id], e.target.checked)}
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words">{chat.title}</span>
                <span className="block text-xs text-gray-500">
                  {/* UTC, so the server and the browser render the same date. */}
                  {chat.startedAt ? chat.startedAt.toISOString().slice(0, 10) : "No date"}
                  {chat.readError ? ` · ${chat.readError}` : ` · ${chat.messageCount} messages`}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
