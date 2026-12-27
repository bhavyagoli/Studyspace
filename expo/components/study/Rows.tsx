import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Assignment, Task } from "@/lib/data";
import { dueLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

import { CheckCircle } from "./CheckCircle";
import { Surface } from "./Surface";

export function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <Surface className="flex-row items-center gap-stack py-stack pl-stack">
      <CheckCircle checked={task.done} onChange={onToggle} label={task.title} />
      <View className="flex-1 py-inline">
        <Text
          className={cn("text-[17px] leading-[22px] text-foreground", task.done && "text-muted-foreground")}
          style={task.done ? { textDecorationLine: "line-through" } : undefined}
        >
          {task.title}
        </Text>
        <Text className="text-[13px] text-muted-foreground">{task.course}</Text>
      </View>
      <Text className="text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {task.time}
      </Text>
    </Surface>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className="h-[6px] overflow-hidden rounded-full bg-muted"
    >
      <View className="h-[6px] rounded-full bg-primary" style={{ width: `${percent}%` }} />
    </View>
  );
}

export function AssignmentRow({ item, today, onToggle }: { item: Assignment; today: Date; onToggle: () => void }) {
  const soon = !item.submitted && item.dueInDays <= 1;
  return (
    <Surface className="flex-row items-center gap-stack pl-stack">
      <CheckCircle checked={item.submitted} onChange={onToggle} label={`${item.title}, submitted`} />
      <View className="flex-1 gap-stack">
        <View>
          <Text className="text-[13px] text-muted-foreground">{item.course}</Text>
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.title}</Text>
        </View>
        {item.submitted ? null : <ProgressBar value={item.progress} label={`${item.title} progress`} />}
        <Text className={cn("text-[15px]", soon ? "font-semibold text-primary" : "text-muted-foreground")}>
          {item.submitted ? "Submitted" : dueLabel(item.dueInDays, today)}
        </Text>
      </View>
    </Surface>
  );
}
