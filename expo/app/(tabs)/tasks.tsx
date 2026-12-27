import { useState } from "react";
import { FlatList, View } from "react-native";

import { EmptyState, SegmentedControl } from "@/components/native";
import { TaskRow } from "@/components/study/Rows";
import { TopBar } from "@/components/study/TopBar";
import { useTabContentStyle } from "@/components/study/useTabInsets";
import { useStore } from "@/lib/store";

type Filter = "all" | "open" | "done";

export default function TasksScreen() {
  const contentStyle = useTabContentStyle();
  const { tasks, toggleTask } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const left = tasks.filter((t) => !t.done).length;
  const shown = tasks.filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done));

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contentStyle}
      data={shown}
      keyExtractor={(t) => t.id}
      ListHeaderComponent={
        <View>
          <TopBar title="Tasks" detail={left ? `${left} of ${tasks.length} left today` : "All done for today"} />
          <View className="px-margin pb-inset">
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { label: "All", value: "all" },
                { label: "To do", value: "open" },
                { label: "Done", value: "done" },
              ]}
            />
          </View>
        </View>
      }
      ItemSeparatorComponent={Gap}
      renderItem={({ item }) => (
        <View className="px-margin">
          <TaskRow task={item} onToggle={() => toggleTask(item.id)} />
        </View>
      )}
      ListEmptyComponent={
        <EmptyState
          title={filter === "done" ? "Nothing ticked off yet" : "Nothing left to do"}
          systemImage="checklist"
          description={filter === "done" ? "Tasks you finish today show up here." : "Every task for today is done."}
        />
      }
    />
  );
}

function Gap() {
  return <View className="h-stack" />;
}
