import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, BackHandler, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AudioWaveform from "@/components/AudioWaveform";
import ConfirmModal from "@/components/ConfirmModal";
import NameModal from "@/components/NameModal";
import RecordingControls from "@/components/RecordingControls";
import ScreenHeader from "@/components/ScreenHeader";
import { useRecorder } from "@/hooks/useAudioRecording";
import { recordingStyles as styles } from "@/styles/recordingStyles";
import { deleteAudioFile } from "@/utils/audioFile";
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
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  } = useRecorder();

  const [status, setStatus] = useState<RecordingStatus>("starting");
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [finalDuration, setFinalDuration] = useState(0);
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
    if (isBusy || isStarting) return;
    setShowDiscardModal(true);
  }, [isBusy, isStarting]);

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
    setShowSaveModal(true);
  }

  function handleSave(name: string) {
    if (!audioUri) return;

    console.log("Recording name:", name);
    console.log("Recording duration:", finalDuration);
    console.log("Recording URI:", audioUri);

    setShowSaveModal(false);

    Alert.alert(
      "Recording captured",
      "Permanent saving will be available in the next phase.",
      [{ text: "OK", onPress: () => router.back() }],
      { cancelable: false },
    );
  }

  function handleCancelSave() {
    setShowSaveModal(false);
  }

  async function handleDiscard() {
    if (isBusy) return;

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

        <AudioWaveform height={100} />
      </View>

      <RecordingControls
        isBusy={isBusy}
        isStarting={isStarting}
        isStopped={isStopped}
        isPaused={isPaused}
        hasError={hasError}
        canPauseResume={canPauseResume}
        onDiscard={handleDiscardPress}
        onStop={handleStop}
        onSave={() => setShowSaveModal(true)}
        onPauseResume={handlePauseResume}
      />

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
        loading={isBusy}
        onCancel={handleCancelDiscard}
        onConfirm={handleDiscard}
      />
    </SafeAreaView>
  );
}
