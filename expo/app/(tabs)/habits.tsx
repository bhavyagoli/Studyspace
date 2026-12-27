import { SymbolView } from "expo-symbols";
import { FlatList, View } from "react-native";

import { CheckCircle } from "@/components/study/CheckCircle";
import { Surface } from "@/components/study/Surface";
import { TopBar } from "@/components/study/TopBar";
import { useTabContentStyle } from "@/components/study/useTabInsets";
import { Text } from "@/components/ui/Text";
import type { Habit } from "@/lib/data";
import { streak } from "@/lib/format";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function HabitsScreen() {
  const contentStyle = useTabContentStyle();
  const { habits, toggleHabit } = useStore();
  const doneToday = habits.filter((h) => h.week[h.week.length - 1]).length;

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contentStyle}
      data={habits}
      keyExtractor={(h) => h.id}
      ListHeaderComponent={<TopBar title="Habits" detail={`${doneToday} of ${habits.length} done today`} />}
      ItemSeparatorComponent={Gap}
      renderItem={({ item }) => (
        <View className="px-margin">
          <HabitCard habit={item} onToggle={() => toggleHabit(item.id)} />
        </View>
      )}
    />
  );
}

function HabitCard({ habit, onToggle }: { habit: Habit; onToggle: () => void }) {
  const c = useThemeColors();
  const today = new Date();
  const run = streak(habit.week, habit.prior);
  return (
    <Surface className="gap-item">
      <View className="flex-row items-center gap-item">
        <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-secondary">
          <SymbolView {...symbolProps(habit.symbol)} size={22} tintColor={c.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{habit.name}</Text>
          <Text className="text-[15px] text-muted-foreground">
            {run === 0 ? "Start a new run today" : `${run} ${run === 1 ? "day" : "days"} in a row`}
          </Text>
        </View>
        <CheckCircle checked={habit.week[habit.week.length - 1]} onChange={onToggle} label={`${habit.name}, done today`} />
      </View>
      <View className="flex-row gap-stack">
        {habit.week.map((done, i) => {
          const date = new Date(today);
          date.setDate(today.getDate() - (habit.week.length - 1 - i));
          const name = date.toLocaleDateString("en-GB", { weekday: "long" });
          return (
            <View
              key={name}
              accessibilityLabel={`${name}, ${done ? "done" : "missed"}`}
              className={cn("min-h-[32px] flex-1 items-center justify-center rounded-[10px]", done ? "bg-primary" : "bg-muted")}
            >
              <Text className={cn("text-[13px] font-semibold", done ? "text-primary-foreground" : "text-muted-foreground")}>
                {name.slice(0, 2)}
              </Text>
            </View>
          );
        })}
      </View>
    </Surface>
  );
}

function Gap() {
  return <View className="h-item" />;
}
