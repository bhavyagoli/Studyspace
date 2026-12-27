import { useEffect, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Stepper } from "@/components/native";
import { Surface } from "@/components/study/Surface";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { profile, updateProfile, goalHours, setGoalHours, focusMinutes, setFocusMinutes } = useStore();
  const [name, setName] = useState(profile?.name ?? "");
  const [course, setCourse] = useState(profile?.course ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName((v) => (v === "" ? profile.name : v));
    setCourse((v) => (v === "" ? profile.course : v));
    setEmail((v) => (v === "" ? profile.email : v));
  }, [profile]);

  const dirty = name !== (profile?.name ?? "") || course !== (profile?.course ?? "") || email !== (profile?.email ?? "");

  const save = async () => {
    setSaving(true);
    const ok = await updateProfile({ name: name.trim(), course: course.trim(), email: email.trim() });
    setSaving(false);
    toast.show({ message: ok ? "Profile saved" : "Couldn't save your profile", symbol: ok ? "checkmark.circle.fill" : "xmark.circle.fill" });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 32, gap: 32 }}
    >
      <Surface className="flex-row items-center gap-inset">
        <View className="h-[64px] w-[64px] items-center justify-center rounded-full bg-primary">
          <Text className="text-[22px] font-semibold text-primary-foreground">{(name.trim() || "?").slice(0, 2).toUpperCase()}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[22px] font-bold text-foreground">{name.trim() || "Your profile"}</Text>
          <Text className="text-[15px] text-muted-foreground">{course.trim() || "Add your course below"}</Text>
          <Text className="text-[15px] text-muted-foreground">{email.trim() || "Add your email below"}</Text>
        </View>
      </Surface>

      <View className="gap-item">
        <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
          Profile
        </Text>
        <Surface className="gap-stack">
          <View className="gap-stack">
            <Text className="text-[15px] text-muted-foreground">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="#8a8a8e"
              accessibilityLabel="Your name"
              className="min-h-[44px] text-[17px] text-foreground"
            />
            <View className="h-hairline bg-border" />
            <Text className="text-[15px] text-muted-foreground">Course</Text>
            <TextInput
              value={course}
              onChangeText={setCourse}
              placeholder="e.g. BSc Computer Science, Year 2"
              placeholderTextColor="#8a8a8e"
              accessibilityLabel="Your course"
              className="min-h-[44px] text-[17px] text-foreground"
            />
            <View className="h-hairline bg-border" />
            <Text className="text-[15px] text-muted-foreground">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@university.ac.uk"
              placeholderTextColor="#8a8a8e"
              autoCapitalize="none"
              keyboardType="email-address"
              accessibilityLabel="Your email"
              className="min-h-[44px] text-[17px] text-foreground"
            />
          </View>
          <Button className="min-h-[52px]" disabled={!dirty || saving} onPress={save} style={{ opacity: !dirty || saving ? 0.4 : 1 }}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </Surface>
      </View>

      <View className="gap-item">
        <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
          Study
        </Text>
        <Surface className="gap-item">
          <Stepper
            label="Daily study goal"
            value={goalHours}
            min={1}
            max={12}
            onChange={setGoalHours}
            format={(v) => `${v} h`}
          />
          <View className="h-hairline bg-border" />
          <Stepper
            label="Focus session"
            value={focusMinutes}
            min={5}
            max={90}
            step={5}
            onChange={setFocusMinutes}
            format={(v) => `${v} min`}
          />
        </Surface>
      </View>

      <View className="items-center gap-inline">
        <Text className="text-[22px] font-bold tracking-tight text-primary">Studyspace</Text>
        <Text className="text-[13px] text-muted-foreground">Everything you change is saved automatically</Text>
      </View>
    </ScrollView>
  );
}
