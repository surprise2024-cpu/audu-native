import { useFocusEffect, useRouter } from "expo-router";
import { Check, Pause, Play, Square, Trash2 } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";

import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import AudioWaveform from "@/components/AudioWaveform";
import ConfirmModal from "@/components/ConfirmModal";
import NameModal from "@/components/NameModal";
import ScreenHeader from "@/components/ScreenHeader";

import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

import { formatDuration } from "@/utils/formatDuration";

type RecordingStatus = "recording" | "paused" | "stopped";

export default function RecordingScreen() {
  const router = useRouter();

  const [status, setStatus] = useState<RecordingStatus>("recording");
  const [duration, setDuration] = useState(0);

  const isRecording = status === "recording";
  const isPaused = status === "paused";
  const isStopped = status === "stopped";

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  useEffect(() => {
    if (!isRecording) return;

    const interval = setInterval(() => {
      setDuration((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          setShowDiscardModal(true);

          return true;
        },
      );

      return () => subscription.remove();
    }, []),
  );

  function handlePauseResume() {
    if (isStopped) return;

    setStatus((previous) =>
      previous === "recording" ? "paused" : "recording",
    );
  }

  function handleStop() {
    if (isStopped) return;

    setStatus("stopped");
    setShowSaveModal(true);
  }

  function handleSave(name: string) {
    console.log("Recording name:", name);
    console.log("Recording duration:", duration);

    setShowSaveModal(false);
    router.back();
  }

  function handleCancelSave() {
    setShowSaveModal(false);
  }

  function handleDiscardPress() {
    setShowDiscardModal(true);
  }

  function handleDiscard() {
    setStatus("stopped");
    setShowDiscardModal(false);
    router.back();
  }

  function handleCancelDiscard() {
    setShowDiscardModal(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="New recording" onBack={handleDiscardPress} />

      <View style={styles.content}>
        <View style={styles.status}>
          <View
            style={[styles.statusDot, !isRecording && styles.inactiveStatusDot]}
          />

          <Text
            style={[
              styles.statusText,
              !isRecording && styles.inactiveStatusText,
            ]}
          >
            {isRecording ? "Recording" : isPaused ? "Paused" : "Stopped"}
          </Text>
        </View>

        <Text style={styles.timer}>{formatDuration(duration)}</Text>

        <AudioWaveform height={100} />
      </View>

      <View style={styles.controls}>
        <View style={styles.control}>
          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              styles.discardButton,
              pressed && styles.pressed,
            ]}
            onPress={handleDiscardPress}
            accessibilityRole="button"
            accessibilityLabel="Discard recording"
          >
            <Trash2 size={22} color={Colors.danger} />
          </Pressable>

          <Text style={styles.controlLabel}>Discard</Text>
        </View>

        <View style={styles.control}>
          <Pressable
            style={({ pressed }) => [
              styles.stopButton,
              isStopped && styles.saveButton,
              pressed && styles.pressed,
            ]}
            onPress={isStopped ? () => setShowSaveModal(true) : handleStop}
            accessibilityRole="button"
            accessibilityLabel={isStopped ? "Save recording" : "Stop recording"}
          >
            {isStopped ? (
              <Check size={28} color={Colors.surface} />
            ) : (
              <Square size={26} color={Colors.surface} fill={Colors.surface} />
            )}
          </Pressable>

          <Text style={styles.controlLabel}>{isStopped ? "Save" : "Stop"}</Text>
        </View>

        <View style={styles.control}>
          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              styles.pauseButton,
              pressed && styles.pressed,
              isStopped && styles.disabledButton,
            ]}
            onPress={handlePauseResume}
            disabled={isStopped}
            accessibilityRole="button"
            accessibilityLabel={
              isPaused ? "Resume recording" : "Pause recording"
            }
          >
            {isPaused ? (
              <Play size={22} color={Colors.primary} />
            ) : (
              <Pause size={22} color={Colors.primary} />
            )}
          </Pressable>

          <Text style={styles.controlLabel}>
            {isPaused ? "Resume" : "Pause"}
          </Text>
        </View>
      </View>

      <NameModal
        visible={showSaveModal}
        mode="save"
        defaultName="note-1"
        onCancel={handleCancelSave}
        onSave={handleSave}
      />

      <ConfirmModal
        visible={showDiscardModal}
        mode="discard"
        onCancel={handleCancelDiscard}
        onConfirm={handleDiscard}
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
    gap: Spacing.xl,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.recording,
  },
  inactiveStatusDot: {
    backgroundColor: Colors.textSecondary,
  },
  statusText: {
    fontSize: FontSize.md,
    fontWeight: "500",
    color: Colors.recording,
  },
  inactiveStatusText: {
    color: Colors.textSecondary,
  },
  timer: {
    fontSize: 56,
    fontWeight: "600",
    color: Colors.text,
    fontVariant: ["tabular-nums"],
  },
  controls: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: Spacing.xxl,
  },
  control: {
    flex: 1,
    alignItems: "center",
    gap: Spacing.sm,
  },
  secondaryButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  discardButton: {
    backgroundColor: Colors.dangerLight,
  },
  pauseButton: {
    backgroundColor: Colors.primaryLight,
  },
  disabledButton: {
    opacity: 0.5,
  },
  stopButton: {
    width: 72,
    height: 72,
    borderRadius: Radius.full,
    backgroundColor: Colors.recording,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  controlLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.8,
  },
});
