import { Empty, Screen } from "@/components/Screen";

export default function Upload() {
  return (
    <Screen title="Upload" next="Upload your ChatGPT export, then choose which chats to use.">
      <Empty>Upload is not built yet.</Empty>
      <p className="text-sm text-gray-600">
        To get your export: in ChatGPT, open Settings, then Data controls, then Export data. ChatGPT emails you a
        download link.
      </p>
    </Screen>
  );
}
