import { Empty, Screen } from "@/components/Screen";

export default function Quality() {
  return (
    <Screen title="Quality report" next="See how well the results match your goal.">
      <Empty>No report yet. It appears after generation.</Empty>
    </Screen>
  );
}
