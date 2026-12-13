import { Empty, Screen } from "@/components/Screen";

export default function Notes() {
  return (
    <Screen title="Notes" next="Read what you struggled with, by topic.">
      <Empty>No notes yet. They appear after generation.</Empty>
    </Screen>
  );
}
