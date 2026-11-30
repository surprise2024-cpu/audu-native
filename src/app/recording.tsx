import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Alert, BackHandler, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AudioWaveform from "@/components/AudioWaveform";
import ConfirmModal from "@/components/ConfirmModal";
import NameModal from "@/components/NameModal";
import RecordingControls from "@/components/RecordingControls";
import ScreenHeader from "@/components/ScreenHeader";
import { useRecorder } from "@/hooks/useAudioRecording";
import {
  getNextRecordingName,
  saveVoiceNote,
} from "@/services/voiceNoteStorage";
import { recordingStyles as styles } from "@/styles/recordingStyles";
import { deleteAudioFile, isValidAudioFile } from "@/utils/audioFile";
import { formatDuration } from "@/utils/formatDuration";

type RecordingStatus =
  | "starting"
  | "recording"
  | "paused"
  | "stopped"
  | "error";

export default function RecordingScreen() {
  const router = useRouter();

  const {
    isBusy,
    duration,
    metering,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  } = useRecorder();

  const [status, setStatus] = useState<RecordingStatus>("starting");
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [finalDuration, setFinalDuration] = useState(0);
  const [defaultName, setDefaultName] = useState("note-1");
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const hasStartedRef = useRef(false);

  const isStarting = status === "starting";
  const isRecording = status === "recording";
  const isPaused = status === "paused";
  const isStopped = status === "stopped";
  const hasError = status === "error";

  const displayedDuration = isStopped ? finalDuration : duration;
  const canPauseResume = !isBusy && (isRecording || isPaused);

  const [waveformLevels, addWaveformLevel] = useReducer(
    (levels: number[], level: number) => [...levels.slice(-27), level],
    [],
  );

  useEffect(() => {
    if (hasStartedRef.current) return;

    hasStartedRef.current = true;

    async function initializeRecording() {
      const started = await startRecording();
      setStatus(started ? "recording" : "error");
    }

    void initializeRecording();
  }, [startRecording]);

  const handleDiscardPress = useCallback(() => {
    if (isBusy || isSaving || isStarting) return;
    setShowDiscardModal(true);
  }, [isBusy, isSaving, isStarting]);

  useEffect(() => {
    if (status !== "recording") return;

    if (typeof metering !== "number" || !Number.isFinite(metering)) {
      return;
    }

    const normalizedLevel = Math.max(0, Math.min(1, (metering + 60) / 60));

    addWaveformLevel(normalizedLevel);
  }, [metering, status]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          handleDiscardPress();
          return true;
        },
      );

      return () => subscription.remove();
    }, [handleDiscardPress]),
  );

  async function handleOpenSave() {
    if (!audioUri || !isStopped || isSaving) return;

    try {
      const nextName = await getNextRecordingName();
      setDefaultName(nextName);
      setShowSaveModal(true);
    } catch (error) {
      console.error("Unable to prepare recording name:", error);
      Alert.alert(
        "Unable to save",
        "Could not prepare a recording name. Please try again.",
      );
    }
  }

  function handlePauseResume() {
    if (!canPauseResume) return;

    if (isRecording && pauseRecording()) {
      setStatus("paused");
    } else if (isPaused && resumeRecording()) {
      setStatus("recording");
    }
  }

  async function handleStop() {
    if (isBusy || (!isRecording && !isPaused)) return;

    const result = await stopRecording();
    if (!result) return;

    setAudioUri(result.uri);
    setFinalDuration(result.duration);

    if (!result.isValid) {
      setStatus("error");
      Alert.alert("Recording error", "No valid audio file was captured.");
      return;
    }

    setStatus("stopped");

    try {
      const nextName = await getNextRecordingName();
      setDefaultName(nextName);
      setShowSaveModal(true);
    } catch (error) {
      console.error("Unable to prepare recording name:", error);
      Alert.alert(
        "Unable to save",
        "Your recording was captured, but its name could not be prepared. Tap Save to try again.",
      );
    }
  }

  async function handleSave(name: string) {
    if (!audioUri || isSaving) return;

    if (!isValidAudioFile(audioUri)) {
      Alert.alert("Save failed", "The recording file could not be found.");
      return;
    }

    setIsSaving(true);

    try {
      await saveVoiceNote(name, audioUri, finalDuration);
      setShowSaveModal(false);
      router.back();
    } catch (error) {
      console.error("Saving recording failed:", error);
      Alert.alert(
        "Save failed",
        "Your recording could not be saved. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancelSave() {
    if (isSaving) return;
    setShowSaveModal(false);
  }

  async function handleDiscard() {
    if (isBusy || isSaving) return;

    let uri = audioUri;

    if (isRecording || isPaused) {
      const result = await stopRecording();
      if (!result) return;

      uri = result.uri;
      setAudioUri(uri);
      setFinalDuration(result.duration);
      setStatus("stopped");
    }

    try {
      if (uri) deleteAudioFile(uri);
    } catch (error) {
      console.error("Discard failed:", error);
      Alert.alert("Discard failed", "Unable to delete the recording.");
      return;
    }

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
            {isStarting
              ? "Preparing..."
              : hasError
                ? "Recording unavailable"
                : isRecording
                  ? "Recording"
                  : isPaused
                    ? "Paused"
                    : "Stopped"}
          </Text>
        </View>

        <Text style={styles.timer}>{formatDuration(displayedDuration)}</Text>

        <AudioWaveform levels={waveformLevels} height={100} barCount={28} />
      </View>

      <RecordingControls
        isBusy={isBusy || isSaving}
        isStarting={isStarting}
        isStopped={isStopped}
        isPaused={isPaused}
        hasError={hasError}
        canPauseResume={canPauseResume}
        onDiscard={handleDiscardPress}
        onStop={handleStop}
        onSave={() => void handleOpenSave()}
        onPauseResume={handlePauseResume}
      />

      <NameModal
        visible={showSaveModal}
        mode="save"
        defaultName={defaultName}
        onCancel={handleCancelSave}
        onSave={handleSave}
      />

      <ConfirmModal
        visible={showDiscardModal}
        mode="discard"
        loading={isBusy || isSaving}
        onCancel={handleCancelDiscard}
        onConfirm={handleDiscard}
      />
    </SafeAreaView>
  );
}
