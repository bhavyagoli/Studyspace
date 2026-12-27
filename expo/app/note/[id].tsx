import { useLocalSearchParams, useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Share, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions, Toggle } from "@/components/native";
import { Surface } from "@/components/study/Surface";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { editedLabel, isBlankNote, noteShareText } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const c = useThemeColors();
  const toast = useToast();
  const { notes, updateNote, deleteNote, restoreNote } = useStore();
  const note = notes.find((n) => n.id === id);
  // A note opened empty is a new one: its title takes the keyboard.
  const [startedBlank] = useState(() => (note ? isBlankNote(note) : false));

  if (!note) return <View className="flex-1 bg-background" />;

  const blank = isBlankNote(note);

  const share = async () => {
    try {
      await Share.share({ message: noteShareText(note), title: note.title.trim() || "Note" });
    } catch (error) {
      // Closing the share menu without sending is not a failure.
      if (error instanceof Error && error.name === "AbortError") return;
      toast.show({ message: "Sharing isn't available on this device" });
    }
  };

  const remove = () => {
    deleteNote(note.id);
    router.back();
    if (!blank) toast.show({ message: "Note deleted", action: { label: "Undo", onPress: () => restoreNote(note) } });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
    >
      <HeaderActions
        actions={[
          {
            icon: "ellipsis.circle",
            label: "More",
            menu: [{ label: "Delete note", icon: "trash", destructive: true, onPress: remove }],
          },
        ]}
      />
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        <Surface className="gap-stack">
          <TextInput
            value={note.title}
            onChangeText={(title) => updateNote(note.id, { title })}
            placeholder="Title"
            placeholderTextColor={c.mutedForeground}
            autoFocus={startedBlank}
            multiline
            scrollEnabled={false}
            submitBehavior="blurAndSubmit"
            returnKeyType="done"
            accessibilityLabel="Note title"
            className="min-h-[44px] py-stack text-[22px] font-bold leading-[28px] text-foreground"
          />
          <View className="h-hairline bg-border" />
          <TextInput
            value={note.body}
            onChangeText={(body) => updateNote(note.id, { body })}
            placeholder="Write your note"
            placeholderTextColor={c.mutedForeground}
            multiline
            scrollEnabled={false}
            textAlignVertical="top"
            accessibilityLabel="Note text"
            className="min-h-[220px] text-[17px] leading-[24px] text-foreground"
          />
          <Text className="text-[13px] text-muted-foreground">{editedLabel(note.updatedAt, new Date())}</Text>
        </Surface>

        <Surface>
          <Toggle
            label="Important"
            detail="Keeps this note on Today"
            value={note.important}
            onChange={(important) => updateNote(note.id, { important })}
          />
        </Surface>

        <Button className="min-h-[52px]" disabled={blank} onPress={share} style={{ opacity: blank ? 0.4 : 1 }}>
          Share with friends
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
