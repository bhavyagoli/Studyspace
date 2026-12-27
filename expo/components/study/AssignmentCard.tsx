import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Assignment } from "@/lib/data";
import { dueLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

import { ProgressBar } from "./Rows";
import { Surface } from "./Surface";

export function AssignmentCard({ item, today }: { item: Assignment; today: Date }) {
  const soon = item.dueInDays <= 1;
  return (
    <Surface className="w-[224px] justify-between gap-inset">
      <View>
        <Text className="text-[13px] text-muted-foreground">{item.course}</Text>
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.title}</Text>
      </View>
      <View className="gap-stack">
        <ProgressBar value={item.progress} label={`${item.title} progress`} />
        <Text className={cn("text-[15px]", soon ? "font-semibold text-primary" : "text-muted-foreground")}>
          {dueLabel(item.dueInDays, today)}
        </Text>
      </View>
    </Surface>
  );
}
