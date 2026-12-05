import { Empty, Screen } from "@/components/Screen";

export default function Start() {
  return (
    <Screen title="Start" next="Upload your ChatGPT export, then describe what you are studying.">
      <Empty>Upload is not built yet.</Empty>
      <p className="text-sm text-gray-600">
        To get your export: in ChatGPT, open Settings, then Data controls, then Export data. ChatGPT emails you a
        download link.
      </p>
      <label className="block">
        <span className="font-medium">What are you studying?</span>
        <textarea disabled rows={4} className="mt-1 w-full rounded-md border border-gray-300 bg-gray-50 p-3" />
      </label>
    </Screen>
  );
}
