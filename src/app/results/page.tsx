import { Empty, Screen } from "@/components/Screen";

export default function Results() {
  return (
    <Screen title="Results" next="Read your notes, problem tables and snippets by topic.">
      <Empty>No results yet. They appear after generation.</Empty>
    </Screen>
  );
}
