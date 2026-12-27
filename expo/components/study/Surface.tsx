import { View, type ViewProps } from "react-native";

import { useDepth } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** The app's card: white, rounded, resting on the page with a soft shadow. */
export function Surface({ className, style, ...props }: ViewProps) {
  const depth = useDepth();
  return <View className={cn("rounded-card bg-card p-inset", className)} style={[depth, style]} {...props} />;
}
