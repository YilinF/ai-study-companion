import { ChatList } from "@/components/ChatList";
import { Empty, Screen } from "@/components/Screen";
import { UploadForm } from "@/components/UploadForm";
import { getDb } from "@/db/client";
import { listChats, type ListedChat } from "@/ingest/list";
import { currentWorkspaceId } from "@/lib/workspace";

async function loadChats(): Promise<ListedChat[] | null> {
  try {
    return await listChats(getDb().db, currentWorkspaceId());
  } catch (error) {
    console.error("Cannot list chats", error);
    return null;
  }
}

export default async function Upload() {
  const chats = await loadChats();
  return (
    <Screen title="Upload" next="Upload your ChatGPT export, then choose which chats to use.">
      <UploadForm />
      <p className="text-sm text-gray-600">
        To get your export: in ChatGPT, open Settings, then Data controls, then Export data. ChatGPT emails you a
        download link. Unzip it and choose <code>conversations.json</code>.
      </p>
      {chats === null ? (
        <p role="alert" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Cannot read the database. Run <code>pnpm db:up</code> and <code>pnpm db:migrate</code>, then reload.
        </p>
      ) : chats.length === 0 ? (
        <Empty>No chats yet.</Empty>
      ) : (
        <ChatList chats={chats} />
      )}
    </Screen>
  );
}
