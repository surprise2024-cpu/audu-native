import { useRouter } from "expo-router";
import { CircleHelp, Mic } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";
import NameModal from "@/components/NameModal";
import RecordingMenu, { type MenuPosition } from "@/components/RecordingMenu";
import SearchInput from "@/components/SearchInput";
import VoiceNoteCard from "@/components/VoiceNoteCard";
import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";
import useAudioRecording from "@/hooks/useAudioRecording";
import { useVoiceNotes } from "@/hooks/useVoiceNotes";
import type { VoiceNote } from "@/types/voiceNote";

export default function HomeScreen() {
  const router = useRouter();

  const { isRequesting, requestPermission } = useAudioRecording();
  const { recordings, isLoading, rename, remove } = useVoiceNotes();

  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState<VoiceNote | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const filteredRecordings = recordings.filter((note) =>
    note.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function handleMenuPress(note: VoiceNote, position: MenuPosition) {
    setSelectedNote(note);
    setMenuPosition(position);
    setShowMenu(true);
  }

  function handleCloseMenu() {
    setShowMenu(false);
  }

  function handleRenamePress() {
    if (!selectedNote) return;
    setShowRenameModal(true);
  }

  function handleSharePress() {
    if (!selectedNote) return;
    console.log("Share:", selectedNote.name);
  }

  function handleDeletePress() {
    if (!selectedNote) return;
    setShowDeleteModal(true);
  }

  async function handleNewRecording() {
    const granted = await requestPermission();

    if (granted) {
      router.push("/recording");
    }
  }

  async function handleRename(name: string) {
    if (!selectedNote) return;

    try {
      await rename(selectedNote.id, name);
      setShowRenameModal(false);
      setSelectedNote(null);
    } catch (error) {
      console.error("Renaming recording failed:", error);
      Alert.alert("Rename failed", "The recording could not be renamed.");
    }
  }

  function handleCancelRename() {
    setShowRenameModal(false);
    setSelectedNote(null);
  }

  async function handleDelete() {
    if (!selectedNote) return;

    try {
      await remove(selectedNote.id);
      setShowDeleteModal(false);
      setSelectedNote(null);
    } catch (error) {
      console.error("Deleting recording failed:", error);
      Alert.alert("Delete failed", "The recording could not be deleted.");
    }
  }

  function handleCancelDelete() {
    setShowDeleteModal(false);
    setSelectedNote(null);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerButton} />

        <Text style={styles.logo}>audu.</Text>

        <Pressable
          style={styles.headerButton}
          onPress={() => router.push("/help")}
          accessibilityRole="button"
          accessibilityLabel="Help and support"
        >
          <CircleHelp size={24} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.title}>Your recordings</Text>
          <Text style={styles.subtitle}>Capture what matters.</Text>
        </View>

        <SearchInput value={search} onChangeText={setSearch} />

        <FlatList
          style={styles.recordings}
          contentContainerStyle={[
            styles.recordingList,
            filteredRecordings.length === 0 && styles.emptyList,
          ]}
          data={filteredRecordings}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <VoiceNoteCard
              note={item}
              onPlay={() =>
                router.push({
                  pathname: "/playback/[id]",
                  params: { id: item.id },
                })
              }
              onMenuPress={(position) => handleMenuPress(item, position)}
            />
          )}
          ListEmptyComponent={
            isLoading ? (
              <View />
            ) : (
              <EmptyState
                variant={recordings.length === 0 ? "recordings" : "search"}
              />
            )
          }
        />
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.recordButton,
            (pressed || isRequesting) && styles.pressed,
          ]}
          onPress={handleNewRecording}
          disabled={isRequesting}
          accessibilityRole="button"
          accessibilityLabel="New recording"
        >
          <Mic size={28} color={Colors.surface} />
        </Pressable>
      </View>

      <RecordingMenu
        visible={showMenu}
        position={menuPosition}
        onClose={handleCloseMenu}
        onRename={handleRenamePress}
        onShare={handleSharePress}
        onDelete={handleDeletePress}
      />

      <NameModal
        visible={showRenameModal}
        mode="rename"
        initialName={selectedNote?.name ?? ""}
        onCancel={handleCancelRename}
        onSave={handleRename}
      />

      <ConfirmModal
        visible={showDeleteModal}
        mode="delete"
        onCancel={handleCancelDelete}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  headerButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: -1.5,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
  heading: {
    gap: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  recordings: {
    flex: 1,
  },
  recordingList: {
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
    paddingHorizontal: 2,
    paddingTop: 2,
  },
  emptyList: {
    flexGrow: 1,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  recordButton: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  pressed: {
    opacity: 0.8,
  },
});
