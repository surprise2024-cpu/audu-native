import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";

import Slider from "@react-native-community/slider";
import { SafeAreaView } from "react-native-safe-area-context";

import AudioControls from "@/components/AudioControls";
import AudioWaveform from "@/components/AudioWaveform";
import Button from "@/components/Button";
import ConfirmModal from "@/components/ConfirmModal";
import NameModal from "@/components/NameModal";
import RecordingMenu, { type MenuPosition } from "@/components/RecordingMenu";
import ScreenHeader from "@/components/ScreenHeader";

import { Colors } from "@/constants/color";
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

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const waveformLevels = [
  0.18, 0.32, 0.56, 0.76, 0.42, 0.9, 0.62, 0.36, 0.58, 0.3, 0.16,
];

export default function PlaybackScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [note, setNote] = useState<VoiceNote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [position, setPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const duration = note?.duration ?? 0;
  const hasEnded = position >= duration;
  const isPlaybackActive = isPlaying && !hasEnded;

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

  useEffect(() => {
    if (!isPlaybackActive || duration <= 0) return;

    const interval = setInterval(() => {
      setPosition((previous) =>
        Math.min(previous + 0.25 * playbackSpeed, duration),
      );
    }, 250);

    return () => clearInterval(interval);
  }, [isPlaybackActive, playbackSpeed, duration]);

  function handleSeek(value: number) {
    if (hasEnded) setIsPlaying(false);
    setPosition(Math.max(0, Math.min(value, duration)));
  }

  function handlePlayPause() {
    if (duration <= 0) return;

    if (hasEnded) {
      setPosition(0);
      setIsPlaying(true);
      return;
    }

    setIsPlaying((previous) => !previous);
  }

  function handleRewind() {
    if (hasEnded) setIsPlaying(false);
    setPosition((previous) => Math.max(0, previous - 10));
  }

  function handleForward() {
    setPosition((previous) => Math.min(duration, previous + 10));
  }

  function handleSpeedChange() {
    setPlaybackSpeed((previous) => {
      const currentIndex = PLAYBACK_SPEEDS.indexOf(previous);
      return PLAYBACK_SPEEDS[(currentIndex + 1) % PLAYBACK_SPEEDS.length];
    });
  }

  function handleMenuPress(position: MenuPosition) {
    setMenuPosition(position);
    setShowMenu(true);
  }

  function handleRenamePress() {
    setShowRenameModal(true);
  }

  function handleSharePress() {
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

    setIsPlaying(false);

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
        onBack={() => router.back()}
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
      </View>

      <View style={styles.footer}>
        <View style={styles.progress}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={note.duration}
            value={position}
            step={0}
            onValueChange={handleSeek}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.primary}
            accessibilityLabel="Playback position"
          />

          <View style={styles.timestamps}>
            <Text style={styles.time}>{formatDuration(position)}</Text>
            <Text style={styles.time}>{formatDuration(note.duration)}</Text>
          </View>
        </View>

        <AudioControls
          isPlaying={isPlaybackActive}
          playbackSpeed={playbackSpeed}
          onPlayPause={handlePlayPause}
          onRewind={handleRewind}
          onForward={handleForward}
          onSpeedChange={handleSpeedChange}
        />
      </View>

      <RecordingMenu
        visible={showMenu}
        position={menuPosition}
        onClose={() => setShowMenu(false)}
        onRename={handleRenamePress}
        onShare={handleSharePress}
        onDelete={() => setShowDeleteModal(true)}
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
