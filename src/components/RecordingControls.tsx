import { Check, Pause, Play, Square, Trash2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { Colors } from "@/constants/color";
import { recordingStyles as styles } from "@/styles/recordingStyles";

type RecordingControlsProps = {
  isBusy: boolean;
  isStarting: boolean;
  isStopped: boolean;
  isPaused: boolean;
  hasError: boolean;
  canPauseResume: boolean;
  onDiscard: () => void;
  onStop: () => void;
  onSave: () => void;
  onPauseResume: () => void;
};

export default function RecordingControls({
  isBusy,
  isStarting,
  isStopped,
  isPaused,
  hasError,
  canPauseResume,
  onDiscard,
  onStop,
  onSave,
  onPauseResume,
}: RecordingControlsProps) {
  const discardDisabled = isBusy || isStarting;
  const stopDisabled = isBusy || isStarting || hasError;

  return (
    <View style={styles.controls}>
      <View style={styles.control}>
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            styles.discardButton,
            pressed && styles.pressed,
            discardDisabled && styles.disabledButton,
          ]}
          onPress={onDiscard}
          disabled={discardDisabled}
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
            stopDisabled && styles.disabledButton,
          ]}
          onPress={isStopped ? onSave : onStop}
          disabled={stopDisabled}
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
            !canPauseResume && styles.disabledButton,
          ]}
          onPress={onPauseResume}
          disabled={!canPauseResume}
          accessibilityRole="button"
          accessibilityLabel={isPaused ? "Resume recording" : "Pause recording"}
        >
          {isPaused ? (
            <Play size={22} color={Colors.primary} />
          ) : (
            <Pause size={22} color={Colors.primary} />
          )}
        </Pressable>

        <Text style={styles.controlLabel}>{isPaused ? "Resume" : "Pause"}</Text>
      </View>
    </View>
  );
}
