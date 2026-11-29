import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";

import { StyleSheet, Text, View } from "react-native";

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
import { FontSize, Radius, Spacing } from "@/constants/theme";

import { sampleRecordings } from "@/data/sampleRecordings";
import { formatDuration } from "@/utils/formatDuration";
import { formatDate } from "@/utils/formateDate";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const waveformLevels = [
  0.18, 0.32, 0.56, 0.76, 0.42, 0.9, 0.62, 0.36, 0.58, 0.3, 0.16,
];

export default function PlaybackScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [position, setPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const [showMenu, setShowMenu] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [renamedNote, setRenamedNote] = useState<string | null>(null);

  const note = sampleRecordings.find((recording) => recording.id === id);

  const duration = note?.duration ?? 0;

  const hasEnded = position >= duration;
  const isPlaybackActive = isPlaying && !hasEnded;

  useEffect(() => {
    if (!isPlaybackActive || duration <= 0) return;

    const interval = setInterval(() => {
      setPosition((previous) =>
        Math.min(previous + 0.25 * playbackSpeed, duration),
      );
    }, 250);

    return () => clearInterval(interval);
  }, [isPlaybackActive, playbackSpeed, duration]);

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

  function handleSeek(value: number) {
    if (hasEnded) {
      setIsPlaying(false);
    }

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
    if (hasEnded) {
      setIsPlaying(false);
    }

    setPosition((previous) => Math.max(0, previous - 10));
  }

  function handleForward() {
    setPosition((previous) => Math.min(duration, previous + 10));
  }

  function handleSpeedChange() {
    setPlaybackSpeed((previous) => {
      const currentIndex = PLAYBACK_SPEEDS.indexOf(previous);

      const nextIndex = (currentIndex + 1) % PLAYBACK_SPEEDS.length;

      return PLAYBACK_SPEEDS[nextIndex];
    });
  }

  function handleMenuPress(position: MenuPosition) {
    setMenuPosition(position);
    setShowMenu(true);
  }

  function handleCloseMenu() {
    setShowMenu(false);
  }

  function handleRenamePress() {
    setShowRenameModal(true);
  }

  function handleSharePress() {
    console.log("Share:", renamedNote ?? note?.name);
  }

  function handleDeletePress() {
    setShowDeleteModal(true);
  }

  function handleRename(name: string) {
    setRenamedNote(name);
    setShowRenameModal(false);
  }

  function handleCancelRename() {
    setShowRenameModal(false);
  }

  function handleDelete() {
    setIsPlaying(false);
    setShowDeleteModal(false);

    console.log("Delete recording:", id);

    router.back();
  }

  function handleCancelDelete() {
    setShowDeleteModal(false);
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
            {renamedNote ?? note.name}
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
        onClose={handleCloseMenu}
        onRename={handleRenamePress}
        onShare={handleSharePress}
        onDelete={handleDeletePress}
      />

      <NameModal
        visible={showRenameModal}
        mode="rename"
        initialName={renamedNote ?? note.name}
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
    paddingHorizontal: Spacing.lg,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xxl,
  },
  artwork: {
    width: "100%",
    maxWidth: 200,
    aspectRatio: 1,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xxl,
  },
  details: {
    width: "100%",
    alignItems: "center",
    gap: Spacing.sm,
  },
  name: {
    fontSize: FontSize.xl,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },
  date: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  footer: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    gap: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  progress: {
    gap: Spacing.xs,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  timestamps: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.sm,
  },
  time: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
});
