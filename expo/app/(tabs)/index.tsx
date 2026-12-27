import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";

import { ProgressRing } from "@/components/native";
import { AssignmentCard } from "@/components/study/AssignmentCard";
import { NoteCard } from "@/components/study/NoteCard";
import { ProgressBar, TaskRow } from "@/components/study/Rows";
import { SectionTitle, TopBar } from "@/components/study/TopBar";
import { useTabContentStyle } from "@/components/study/useTabInsets";
import { WeekChart } from "@/components/study/WeekChart";
import { Text } from "@/components/ui/Text";
import { profile } from "@/lib/data";
import { durationText, greeting, isBlankNote, splitMinutes } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function TodayScreen() {
  const router = useRouter();
  const contentStyle = useTabContentStyle();
  const { tasks, assignments, notes, studiedToday, goalHours, toggleTask } = useStore();
  const now = new Date();
  const done = tasks.filter((t) => t.done).length;
  const open = tasks.filter((t) => !t.done);
  const upcoming = assignments.filter((a) => !a.submitted).sort((a, b) => a.dueInDays - b.dueInDays);
  const important = notes.filter((n) => n.important && !isBlankNote(n));
  const { hours, minutes } = splitMinutes(studiedToday);
  const goalMinutes = goalHours * 60;
  const toGo = Math.max(0, goalMinutes - studiedToday);

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={contentStyle}>
      <TopBar
        title={`${greeting(now.getHours())},\n${profile.firstName}`}
        detail={now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
      />

      <View className="mx-margin flex-row items-center gap-inset rounded-hero bg-secondary p-inset">
        <ProgressRing
          progress={tasks.length ? done / tasks.length : 0}
          size={120}
          label={`${done}/${tasks.length}`}
          caption="tasks done"
          next="Start a task"
          accessibilityLabel={`${done} of ${tasks.length} tasks done today`}
        />
        <View className="flex-1 gap-stack">
          <Text className="text-[15px] text-muted-foreground">Studied today</Text>
          <View className="flex-row items-baseline gap-inline" accessibilityLabel={durationText(studiedToday)}>
            <Text className="text-[34px] font-bold leading-[41px] tracking-tight text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {hours}
            </Text>
            <Text className="mr-inline text-[17px] font-semibold text-foreground">h</Text>
            <Text className="text-[34px] font-bold leading-[41px] tracking-tight text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {minutes}
            </Text>
            <Text className="text-[17px] font-semibold text-foreground">min</Text>
          </View>
          <ProgressBar value={studiedToday / goalMinutes} label="Study time toward today's goal" />
          <Text className="text-[13px] text-muted-foreground">
            {toGo > 0 ? `${durationText(toGo)} to your ${goalHours} h goal` : `${goalHours} h goal reached`}
          </Text>
        </View>
      </View>

      <View className="mt-group">
        <SectionTitle title={open.length ? `${open.length} left today` : "All done today"} action="All tasks" onAction={() => router.navigate("/tasks")} />
        <View className="gap-stack px-margin">
          {open.slice(0, 3).map((task) => (
            <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task.id)} />
          ))}
          {open.length === 0 ? <Text className="text-[15px] text-muted-foreground">Every task for today is ticked off.</Text> : null}
        </View>
      </View>

      <View className="mt-group">
        <SectionTitle title="Due soon" action="All" onAction={() => router.navigate("/assignments")} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20, gap: 12 }}
        >
          {upcoming.slice(0, 5).map((item) => (
            <AssignmentCard key={item.id} item={item} today={now} />
          ))}
        </ScrollView>
      </View>

      <View className="mt-item">
        <SectionTitle title="Important notes" action="All notes" onAction={() => router.push("/notes")} />
        {important.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20, gap: 12 }}
          >
            {important.slice(0, 5).map((note) => (
              <NoteCard key={note.id} note={note} now={now} className="w-[224px]" />
            ))}
          </ScrollView>
        ) : (
          <Text className="px-margin pb-margin text-[15px] text-muted-foreground">
            Notes you mark as important show up here.
          </Text>
        )}
      </View>

      <View className="mt-item">
        <SectionTitle title="Last 7 days" />
        <View className="px-margin">
          <WeekChart />
        </View>
      </View>
    </ScrollView>
  );
}
