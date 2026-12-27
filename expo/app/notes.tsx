import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, HeaderActions, SegmentedControl } from "@/components/native";
import { NoteCard } from "@/components/study/NoteCard";
import { isBlankNote } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";

type Filter = "all" | "important";

export default function NotesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { notes: stored, addNote, discardBlankNotes } = useStore();
  // A note opened and left empty is not kept: it is hidden at once and dropped when this list is back in view.
  const notes = stored.filter((n) => !isBlankNote(n));
  useFocusEffect(useCallback(() => discardBlankNotes(), [discardBlankNotes]));
  const [filter, setFilter] = useState<Filter>("all");
  const now = new Date();
  const shown = filter === "all" ? notes : notes.filter((n) => n.important);
  const newNote = () => router.push(`/note/${addNote()}`);

  return (
    <>
      <HeaderActions actions={[{ icon: "square.and.pencil", label: "New note", onPress: newNote }]} />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, flexGrow: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 32 }}
        data={shown}
        keyExtractor={(n) => n.id}
        ListHeaderComponent={
          notes.length ? (
            <View className="pb-inset">
              <SegmentedControl
                value={filter}
                onChange={setFilter}
                options={[
                  { label: "All", value: "all" },
                  { label: "Important", value: "important" },
                ]}
              />
            </View>
          ) : undefined
        }
        ItemSeparatorComponent={Gap}
        renderItem={({ item }) => <NoteCard note={item} now={now} />}
        ListEmptyComponent={
          notes.length ? (
            <EmptyState title="No important notes" systemImage="star" description="Mark a note as important to keep it on Today." />
          ) : (
            <EmptyState
              title="No notes yet"
              systemImage="note.text"
              description="Write down what you need to remember and share it with friends."
              action={{ label: "New note", onPress: newNote }}
            />
          )
        }
      />
    </>
  );
}

function Gap() {
  return <View className="h-item" />;
}
