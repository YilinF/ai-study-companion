import { Empty, Screen } from "@/components/Screen";

export default function Activity() {
  return (
    <Screen title="Activity log" next="See what the agent changed for each new or continued chat, and why.">
      <Empty>No activity yet. Generate notes first.</Empty>
    </Screen>
  );
}
