import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";

import { Countdown, SegmentedControl } from "@/components/native";
import { Surface } from "@/components/study/Surface";
import { SectionTitle, TopBar } from "@/components/study/TopBar";
import { useTabContentStyle } from "@/components/study/useTabInsets";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { durationText } from "@/lib/format";
import { impact } from "@/lib/haptics";
import { useStore } from "@/lib/store";
import { useDepth, useThemeColors } from "@/lib/theme";

const LENGTHS = [25, 45, 60];

function fresh(minutes: number) {
  const now = new Date();
  return { to: new Date(now.getTime() + minutes * 60_000), pausedAt: now as Date | undefined, started: false };
}

export default function TimerScreen() {
  const contentStyle = useTabContentStyle();
  const c = useThemeColors();
  const depth = useDepth();
  const toast = useToast();
  const { sessions, studiedToday, focusMinutes, setFocusMinutes, addSession } = useStore();
  const [timer, setTimer] = useState(() => fresh(focusMinutes));
  const running = !timer.pausedAt;

  // A new length from here or from Settings restarts a timer that is not running.
  useEffect(() => {
    setTimer((t) => (t.started ? t : fresh(focusMinutes)));
  }, [focusMinutes]);

  const start = () => {
    impact();
    setTimer((t) => {
      const left = t.to.getTime() - (t.pausedAt ?? new Date()).getTime();
      return { to: new Date(Date.now() + left), pausedAt: undefined, started: true };
    });
  };
  const pause = () => setTimer((t) => ({ ...t, pausedAt: new Date() }));
  const reset = () => setTimer(fresh(focusMinutes));
  const finish = () => {
    addSession(focusMinutes);
    setTimer(fresh(focusMinutes));
    toast.show({ message: `${focusMinutes} min focus session logged`, symbol: "checkmark.circle.fill" });
  };

  const length = LENGTHS.includes(focusMinutes) ? String(focusMinutes) : "";

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contentStyle}
      data={[...sessions].reverse()}
      keyExtractor={(s) => s.id}
      ListHeaderComponent={
        <View>
          <TopBar title="Study timer" detail={`${durationText(studiedToday)} studied today`} />
          <View className="items-center px-margin">
            <View
              className="h-[248px] w-[248px] items-center justify-center rounded-full bg-card"
              style={[depth, { borderWidth: 10, borderColor: c.secondary }]}
            >
              <Countdown
                to={timer.to}
                pausedAt={timer.pausedAt}
                onEnd={finish}
                size={56}
                weight="bold"
              />
              <Text className="text-[15px] text-muted-foreground">
                {running ? "Focusing" : timer.started ? "Paused" : `${focusMinutes} min focus`}
              </Text>
            </View>
          </View>
          <View className="gap-inset px-margin pt-group">
            {timer.started ? null : (
              <SegmentedControl
                value={length}
                onChange={(v) => setFocusMinutes(Number(v))}
                options={LENGTHS.map((m) => ({ label: `${m} min`, value: String(m) }))}
              />
            )}
            <View className="flex-row gap-item">
              {timer.started ? (
                <Button variant="tinted" className="min-h-[52px] flex-1" onPress={reset}>
                  Reset
                </Button>
              ) : null}
              <Button className="min-h-[52px] flex-1" onPress={running ? pause : start}>
                {running ? "Pause" : timer.started ? "Resume" : "Start focus"}
              </Button>
            </View>
          </View>
          <View className="pt-group">
            <SectionTitle title="Today's sessions" />
          </View>
        </View>
      }
      ItemSeparatorComponent={Gap}
      renderItem={({ item }) => (
        <View className="px-margin">
          <Surface className="min-h-[56px] flex-row items-center gap-item">
            <Text className="flex-1 text-[17px] text-foreground">{item.subject}</Text>
            <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {item.startedAt}
            </Text>
            <Text className="min-w-[56px] text-right text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {item.minutes} min
            </Text>
          </Surface>
        </View>
      )}
    />
  );
}

function Gap() {
  return <View className="h-stack" />;
}
