import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { readable, space } from "@/lib/theme-layout";

/** Padding for a tab screen's scroll content: iOS insets it natively, Android and Quick view need the top inset. */
export function useTabContentStyle() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    ...readable,
    paddingTop: Platform.OS === "ios" ? 0 : insets.top,
    paddingBottom: clearance + space.group,
  };
}
