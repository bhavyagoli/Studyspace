import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useStore } from "@/lib/store";

interface TopBarProps {
  title: string;
  detail?: string;
}

/** The top of every tab: the screen's title and the profile, which opens Settings. */
export function TopBar({ title, detail }: TopBarProps) {
  const router = useRouter();
  const { profile } = useStore();
  const name = profile?.name ?? "Profile";
  const initials = profile?.initials ?? "";
  return (
    <View className="flex-row items-start gap-item px-margin pb-margin pt-stack">
      <View className="flex-1">
        <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] tracking-tight text-foreground">
          {title}
        </Text>
        {detail ? <Text className="mt-inline text-[15px] text-muted-foreground">{detail}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, profile and settings`}
        onPress={() => router.push("/settings")}
        className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-70"
      >
        <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary">
          <Text className="text-[15px] font-semibold text-primary-foreground">{initials}</Text>
        </View>
      </Pressable>
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="min-h-[44px] flex-row items-center px-margin">
      <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-foreground">
        {title}
      </Text>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} className="min-h-[44px] justify-center pl-inset active:opacity-60">
          <Text className="text-[15px] font-semibold text-primary">{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
