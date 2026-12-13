"use client";

import { useActionState, useState } from "react";
import { upload, type UploadState } from "@/app/actions";
import { MAX_UPLOAD_MB } from "@/lib/limits";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function UploadForm() {
  const [state, action, pending] = useActionState<UploadState, FormData>(upload, {});
  const [tooBig, setTooBig] = useState(false);
  const { summary } = state;

  return (
    <div className="space-y-2">
      <form action={action} className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-300 p-4">
        <label className="text-sm">
          <span className="sr-only">ChatGPT export file (conversations.json)</span>
          <input
            type="file"
            name="file"
            accept=".json,application/json"
            required
            className="cursor-pointer text-gray-600 file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-gray-400 file:bg-gray-100 file:px-3 file:py-1.5 file:font-medium file:text-gray-900 hover:file:bg-gray-200"
            onChange={(e) => setTooBig((e.target.files?.[0]?.size ?? 0) > MAX_UPLOAD_MB * 1024 * 1024)}
          />
        </label>
        <button
          type="submit"
          disabled={pending || tooBig}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
        >
          {pending ? "Reading…" : "Upload"}
        </button>
      </form>
      {tooBig && (
        <p role="alert" className="text-sm text-red-700">
          This file is over {MAX_UPLOAD_MB} MB. Run <code>pnpm export:trim &lt;name&gt;</code> to keep only the chats you want.
        </p>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {summary && (
        <p role="status" className="text-sm text-gray-700">
          {plural(summary.added, "new chat")}, {summary.updated} continued, {summary.unchanged} unchanged.{" "}
          {plural(summary.newMessages, "new message")}.
          {summary.unreadable > 0 && ` ${plural(summary.unreadable, "chat")} could not be read.`}
        </p>
      )}
    </div>
  );
}
