import { Empty, Screen } from "@/components/Screen";

export default function Chats() {
  return (
    <Screen title="Choose chats" next="Tick the chats that belong to your goal.">
      <Empty>No chats yet. Upload an export on the Start screen.</Empty>
    </Screen>
  );
}
