import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Note } from "@/lib/data";
import { editedLabel } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Surface } from "./Surface";

/** A note as it appears in the list and on Today; the whole card opens it. */
export function NoteCard({ note, now, className }: { note: Note; now: Date; className?: string }) {
  const router = useRouter();
  const c = useThemeColors();
  const title = note.title.trim() || "Untitled note";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}${note.important ? ", important" : ""}, ${editedLabel(note.updatedAt, now)}`}
      onPress={() => router.push(`/note/${note.id}`)}
      className={cn("active:opacity-70", className)}
    >
      <Surface className="min-h-[132px] justify-between gap-item">
        <View className="gap-inline">
          <Text numberOfLines={2} className="text-[17px] font-semibold leading-[22px] text-foreground">
            {title}
          </Text>
          {note.body.trim() ? (
            <Text numberOfLines={2} className="text-[15px] leading-[20px] text-muted-foreground">
              {note.body.trim().replace(/\s*\n+\s*/g, " ")}
            </Text>
          ) : null}
        </View>
        <View className="flex-row items-center gap-stack">
          <Text className="flex-1 text-[13px] text-muted-foreground">{editedLabel(note.updatedAt, now)}</Text>
          {note.important ? <SymbolView {...symbolProps("star.fill")} size={16} tintColor={c.primary} /> : null}
        </View>
      </Surface>
    </Pressable>
  );
}
