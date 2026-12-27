import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface CheckCircleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export function CheckCircle({ checked, onChange, label }: CheckCircleProps) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => {
        tick();
        onChange();
      }}
      className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
    >
      <View
        className={cn(
          "h-[26px] w-[26px] items-center justify-center rounded-full",
          checked ? "bg-primary" : "border-2 border-muted-foreground/40",
        )}
      >
        {checked ? <SymbolView {...symbolProps("checkmark", { weight: "bold" })} size={15} tintColor={c.primaryForeground} /> : null}
      </View>
    </Pressable>
  );
}
