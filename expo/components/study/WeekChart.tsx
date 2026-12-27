import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { pastWeekMinutes } from "@/lib/data";
import { durationText } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

import { Surface } from "./Surface";

const BAR_HEIGHT = 112;

/** Study time for the last seven days as bars; today's is the strong one. */
export function WeekChart() {
  const { studiedToday } = useStore();
  const today = new Date();
  const days = [...pastWeekMinutes, studiedToday].map((minutes, i, all) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (all.length - 1 - i));
    return { minutes, date, isToday: i === all.length - 1 };
  });
  const total = days.reduce((sum, d) => sum + d.minutes, 0);
  const max = Math.max(60, ...days.map((d) => d.minutes));
  const best = days.reduce((a, b) => (b.minutes > a.minutes ? b : a));
  const bestName = best.isToday ? "today" : best.date.toLocaleDateString("en-GB", { weekday: "long" });

  return (
    <Surface className="gap-inset">
      <View>
        <Text className="text-[22px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {durationText(total)}
        </Text>
        <Text className="text-[15px] text-muted-foreground">Most on {bestName}</Text>
      </View>
      <View
        className="flex-row items-end gap-stack"
        accessible
        accessibilityLabel={`Study time for the last 7 days: ${days
          .map((d) => `${d.date.toLocaleDateString("en-GB", { weekday: "long" })} ${durationText(d.minutes)}`)
          .join(", ")}`}
      >
        {days.map((d) => (
          <View key={d.date.toDateString()} className="flex-1 items-center gap-stack">
            <View className="w-full justify-end" style={{ height: BAR_HEIGHT }}>
              <View
                className={cn("w-full rounded-[8px]", d.isToday ? "bg-primary" : d.minutes ? "bg-primary/30" : "bg-muted")}
                style={{ height: Math.max(6, (d.minutes / max) * BAR_HEIGHT) }}
              />
            </View>
            <Text className={cn("text-[13px]", d.isToday ? "font-semibold text-foreground" : "text-muted-foreground")}>
              {d.date.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}
            </Text>
          </View>
        ))}
      </View>
    </Surface>
  );
}
