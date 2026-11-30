import Slider from "@react-native-community/slider";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AudioControls from "@/components/AudioControls";
import AudioWaveform from "@/components/AudioWaveform";
import Button from "@/components/Button";
import ConfirmModal from "@/components/ConfirmModal";
import NameModal from "@/components/NameModal";
import RecordingMenu, { type MenuPosition } from "@/components/RecordingMenu";
import ScreenHeader from "@/components/ScreenHeader";

import { Colors } from "@/constants/color";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import {
  deleteVoiceNote,
  getVoiceNotes,
  renameVoiceNote,
} from "@/services/voiceNoteStorage";
import { playbackStyles as styles } from "@/styles/playbackStyles";
import type { VoiceNote } from "@/types/voiceNote";
import { deleteAudioFile } from "@/utils/audioFile";
import { formatDuration } from "@/utils/formatDuration";
import { formatDate } from "@/utils/formateDate";

const waveformLevels = [
  0.18, 0.32, 0.56, 0.76, 0.42, 0.9, 0.62, 0.36, 0.58, 0.3, 0.16,
];

export default function PlaybackScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [note, setNote] = useState<VoiceNote | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const {
    position,
    duration,
    isPlaying,
    isLoaded,
    playbackSpeed,
    error,
    togglePlayback,
    seek,
    skip,
    changeSpeed,
    pause,
  } = useAudioPlayback(note?.uri ?? null, note?.duration ?? 0);

  useEffect(() => {
    let isMounted = true;

    async function loadNote() {
      try {
        const recordings = await getVoiceNotes();
        const savedNote = recordings.find((recording) => recording.id === id);

        if (isMounted) setNote(savedNote ?? null);
      } catch (error) {
        console.error("Loading playback recording failed:", error);
        Alert.alert("Unable to load recording", "Please try again.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadNote();

    return () => {
      isMounted = false;
    };
  }, [id]);

  function handleMenuPress(position: MenuPosition) {
    setMenuPosition(position);
    setShowMenu(true);
  }

  function handleRenamePress() {
    setShowMenu(false);
    setShowRenameModal(true);
  }

  function handleSharePress() {
    setShowMenu(false);
    if (note) console.log("Share:", note.name);
  }

  async function handleRename(name: string) {
    if (!note) return;

    try {
      await renameVoiceNote(note.id, name);
      setNote((previous) =>
        previous
          ? {
              ...previous,
              name: name.trim(),
              updatedAt: new Date().toISOString(),
            }
          : previous,
      );
      setShowRenameModal(false);
    } catch (error) {
      console.error("Renaming recording failed:", error);
      Alert.alert("Rename failed", "The recording could not be renamed.");
    }
  }

  async function handleDelete() {
    if (!note) return;

    pause();

    try {
      await deleteVoiceNote(note.id);

      try {
        deleteAudioFile(note.uri);
      } catch (error) {
        console.error("Recording file cleanup failed:", error);
        Alert.alert(
          "Recording removed",
          "The recording was removed from your list, but its audio file could not be deleted.",
        );
      }

      setShowDeleteModal(false);
      router.replace("/");
    } catch (error) {
      console.error("Deleting recording failed:", error);
      Alert.alert("Delete failed", "The recording could not be deleted.");
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Now playing" onBack={() => router.back()} />
      </SafeAreaView>
    );
  }

  if (!note) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Now playing" onBack={() => router.back()} />

        <View style={styles.content}>
          <Text style={styles.name}>Recording not found</Text>
          <Button title="Return home" onPress={() => router.replace("/")} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Now playing"
        onBack={() => {
          pause();
          router.back();
        }}
        onMenuPress={handleMenuPress}
      />

      <View style={styles.content}>
        <View style={styles.artwork}>
          <AudioWaveform levels={waveformLevels} barCount={11} height={100} />
        </View>

        <View style={styles.details}>
          <Text style={styles.name} numberOfLines={2}>
            {note.name}
          </Text>
          <Text style={styles.date}>{formatDate(note.createdAt)}</Text>
        </View>

        {!isLoaded && !error ? (
          <Text style={styles.date}>Loading audio...</Text>
        ) : null}

        {error ? (
          <Text style={styles.date}>
            Unable to load audio. Please try again.
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.progress}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={Math.max(duration, 0)}
            value={Math.min(position, duration)}
            step={0}
            onValueChange={(value) => void seek(value)}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.primary}
            disabled={!isLoaded || duration <= 0}
            accessibilityLabel="Playback position"
          />

          <View style={styles.timestamps}>
            <Text style={styles.time}>{formatDuration(position)}</Text>
            <Text style={styles.time}>{formatDuration(duration)}</Text>
          </View>
        </View>

        <AudioControls
          isPlaying={isPlaying}
          playbackSpeed={playbackSpeed}
          onPlayPause={togglePlayback}
          onRewind={() => skip(-10)}
          onForward={() => skip(10)}
          onSpeedChange={changeSpeed}
        />
      </View>

      <RecordingMenu
        visible={showMenu}
        position={menuPosition}
        onClose={() => setShowMenu(false)}
        onRename={handleRenamePress}
        onShare={handleSharePress}
        onDelete={() => {
          setShowMenu(false);
          setShowDeleteModal(true);
        }}
      />

      <NameModal
        visible={showRenameModal}
        mode="rename"
        initialName={note.name}
        onCancel={() => setShowRenameModal(false)}
        onSave={handleRename}
      />

      <ConfirmModal
        visible={showDeleteModal}
        mode="delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
}
