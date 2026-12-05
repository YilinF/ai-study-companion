import { Empty, Screen } from "@/components/Screen";

export default function Review() {
  return (
    <Screen title="Review draft" next="Check the suggested topics, pages and rules before anything is generated.">
      <Empty>No draft yet. Choose chats first.</Empty>
    </Screen>
  );
}
