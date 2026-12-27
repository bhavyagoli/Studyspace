import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet, type ViewStyle } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f6f5fa",
    foreground: "#1e1b2e",
    card: "#ffffff",
    cardForeground: "#1e1b2e",
    primary: "#6b58c8",
    primaryForeground: "#ffffff",
    secondary: "#e9e4fa",
    secondaryForeground: "#1e1b2e",
    muted: "#ebeaf0",
    mutedForeground: "#5e5a73",
    destructive: "#be2846",
    destructiveForeground: "#ffffff",
    border: "#e2e0eb",
    input: "#ebeaf0",
  },
  dark: {
    background: "#121019",
    foreground: "#f2f0fa",
    card: "#1c1928",
    cardForeground: "#f2f0fa",
    primary: "#ac9cf4",
    primaryForeground: "#17122b",
    secondary: "#2c2644",
    secondaryForeground: "#f2f0fa",
    muted: "#262233",
    mutedForeground: "#a9a4bf",
    destructive: "#ff7085",
    destructiveForeground: "#1e080e",
    border: "#322d44",
    input: "#262233",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Studyspace: a lavender planner page; cards rest on it with a soft violet-ink shadow, and things settle into place.
export function useDepth(): ViewStyle {
  const scheme = useAppColorScheme();
  return scheme === "dark"
    ? { borderWidth: hairline, borderColor: palette.dark.border }
    : { boxShadow: "0 1px 2px rgba(30, 27, 46, 0.05), 0 8px 20px rgba(60, 45, 130, 0.07)" };
}
