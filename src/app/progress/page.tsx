import { Empty, Screen } from "@/components/Screen";

export default function Progress() {
  return (
    <Screen title="Progress" next="Follow each step, with its status and cost.">
      <Empty>Nothing is running. Approve a draft to begin.</Empty>
    </Screen>
  );
}
