import { useState } from "react";
import { FlatList, View } from "react-native";

import { EmptyState, SegmentedControl } from "@/components/native";
import { AssignmentRow } from "@/components/study/Rows";
import { TopBar } from "@/components/study/TopBar";
import { useTabContentStyle } from "@/components/study/useTabInsets";
import { useToast } from "@/components/ui/Toast";
import type { Assignment } from "@/lib/data";
import { useStore } from "@/lib/store";

type Filter = "upcoming" | "submitted";

export default function AssignmentsScreen() {
  const contentStyle = useTabContentStyle();
  const toast = useToast();
  const { assignments, setSubmitted } = useStore();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const today = new Date();
  const upcoming = assignments.filter((a) => !a.submitted).sort((a, b) => a.dueInDays - b.dueInDays);
  const submitted = assignments.filter((a) => a.submitted).sort((a, b) => b.dueInDays - a.dueInDays);
  const thisWeek = upcoming.filter((a) => a.dueInDays <= 7).length;

  const toggle = (item: Assignment) => {
    setSubmitted(item.id, !item.submitted);
    if (!item.submitted) {
      toast.show({ message: "Marked as submitted", action: { label: "Undo", onPress: () => setSubmitted(item.id, false) } });
    }
  };

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contentStyle}
      data={filter === "upcoming" ? upcoming : submitted}
      keyExtractor={(a) => a.id}
      ListHeaderComponent={
        <View>
          <TopBar title="Assignments" detail={thisWeek ? `${thisWeek} due in the next 7 days` : "Nothing due this week"} />
          <View className="px-margin pb-inset">
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { label: "Upcoming", value: "upcoming" },
                { label: "Submitted", value: "submitted" },
              ]}
            />
          </View>
        </View>
      }
      ItemSeparatorComponent={Gap}
      renderItem={({ item }) => (
        <View className="px-margin">
          <AssignmentRow item={item} today={today} onToggle={() => toggle(item)} />
        </View>
      )}
      ListEmptyComponent={
        <EmptyState
          title={filter === "upcoming" ? "Nothing due" : "Nothing submitted yet"}
          systemImage="doc.text"
          description={filter === "upcoming" ? "Every assignment is handed in." : "Assignments you hand in show up here."}
        />
      }
    />
  );
}

function Gap() {
  return <View className="h-item" />;
}
