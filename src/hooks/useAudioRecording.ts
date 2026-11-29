import {
    getRecordingPermissionsAsync,
    RecordingPresets,
    requestRecordingPermissionsAsync,
    setAudioModeAsync,
    useAudioRecorder,
    useAudioRecorderState,
} from "expo-audio";
import { useCallback, useRef, useState } from "react";
import { Alert, Linking } from "react-native";

import { isValidAudioFile } from "@/utils/audioFile";

type RecordingResult = {
  uri: string | null;
  duration: number;
  isValid: boolean;
};

export default function useAudioRecording() {
  const [isRequesting, setIsRequesting] = useState(false);
  const requestingRef = useRef(false);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (requestingRef.current) return false;

    requestingRef.current = true;
    setIsRequesting(true);

    try {
      let permission = await getRecordingPermissionsAsync();

      if (!permission.granted && permission.canAskAgain) {
        permission = await requestRecordingPermissionsAsync();
      }

      if (permission.granted) return true;

      Alert.alert(
        "Microphone permission required",
        "Please allow microphone access to record voice notes.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open settings",
            onPress: () => {
              Linking.openSettings().catch(() => {
                Alert.alert("Unable to open settings");
              });
            },
          },
        ],
      );

      return false;
    } catch (error) {
      console.error("Microphone permission failed:", error);
      Alert.alert(
        "Microphone unavailable",
        "Unable to access microphone permissions. Please try again.",
      );
      return false;
    } finally {
      requestingRef.current = false;
      setIsRequesting(false);
    }
  }, []);

  return { isRequesting, requestPermission };
}

export function useRecorder() {
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    directory: "document",
    isMeteringEnabled: true,
  });

  const recorderState = useAudioRecorderState(recorder, 250);

  const [isBusy, setIsBusy] = useState(false);
  const busyRef = useRef(false);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      let permission = await getRecordingPermissionsAsync();

      if (!permission.granted && permission.canAskAgain) {
        permission = await requestRecordingPermissionsAsync();
      }

      if (permission.granted) return true;

      Alert.alert(
        "Microphone permission required",
        "Please allow microphone access to record voice notes.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open settings",
            onPress: () => {
              Linking.openSettings().catch(() => {
                Alert.alert("Unable to open settings");
              });
            },
          },
        ],
      );

      return false;
    } catch (error) {
      console.error("Microphone permission failed:", error);
      Alert.alert(
        "Microphone unavailable",
        "Unable to access microphone permissions. Please try again.",
      );
      return false;
    }
  }, []);

  const startRecording = useCallback(async (): Promise<boolean> => {
    if (busyRef.current) return false;

    busyRef.current = true;
    setIsBusy(true);

    try {
      const permissionGranted = await requestPermission();

      if (!permissionGranted) return false;

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();
      recorder.record();

      return true;
    } catch (error) {
      console.error("Recording failed:", error);

      try {
        await setAudioModeAsync({ allowsRecording: false });
      } catch (resetError) {
        console.error("Audio reset failed:", resetError);
      }

      Alert.alert(
        "Recording failed",
        "Unable to start recording. Please try again.",
      );

      return false;
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  }, [recorder, requestPermission]);

  const pauseRecording = useCallback((): boolean => {
    if (busyRef.current) return false;

    try {
      recorder.pause();
      return true;
    } catch (error) {
      console.error("Pause failed:", error);
      return false;
    }
  }, [recorder]);

  const resumeRecording = useCallback((): boolean => {
    if (busyRef.current) return false;

    try {
      recorder.record();
      return true;
    } catch (error) {
      console.error("Resume failed:", error);
      return false;
    }
  }, [recorder]);

  const stopRecording =
    useCallback(async (): Promise<RecordingResult | null> => {
      if (busyRef.current) return null;

      busyRef.current = true;
      setIsBusy(true);

      try {
        // Capture duration BEFORE stopping the recorder.
        const statusDuration = recorder.getStatus().durationMillis / 1000;
        const currentTime = recorder.currentTime;

        const duration = Math.max(
          Number.isFinite(statusDuration) ? statusDuration : 0,
          Number.isFinite(currentTime) ? currentTime : 0,
        );

        await recorder.stop();

        const uri = recorder.uri;

        try {
          await setAudioModeAsync({ allowsRecording: false });
        } catch (resetError) {
          console.error("Audio reset failed:", resetError);
        }

        return {
          uri,
          duration,
          isValid: uri !== null && isValidAudioFile(uri),
        };
      } catch (error) {
        console.error("Stop recording failed:", error);

        Alert.alert("Recording error", "Unable to stop the recording.");
        return null;
      } finally {
        busyRef.current = false;
        setIsBusy(false);
      }
    }, [recorder]);

  return {
    isBusy,
    isRecording: recorderState.isRecording,
    duration: recorderState.durationMillis / 1000,
    metering: recorderState.metering,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  };
}
