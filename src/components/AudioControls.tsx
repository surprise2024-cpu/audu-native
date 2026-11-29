import { Pause, Play, RotateCcw, RotateCw } from "lucide-react-native";

import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/color";
import { FontSize, Radius } from "@/constants/theme";

type AudioControlsProps = {
  isPlaying: boolean;
  playbackSpeed: number;
  onPlayPause: () => void;
  onRewind: () => void;
  onForward: () => void;
  onSpeedChange: () => void;
};

export default function AudioControls({
  isPlaying,
  playbackSpeed,
  onPlayPause,
  onRewind,
  onForward,
  onSpeedChange,
}: AudioControlsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        style={styles.controlButton}
        onPress={onSpeedChange}
        accessibilityRole="button"
        accessibilityLabel={`Playback speed ${playbackSpeed} times`}
      >
        <Text style={styles.speedText}>{playbackSpeed}x</Text>
      </Pressable>

      <Pressable
        style={styles.controlButton}
        onPress={onRewind}
        accessibilityRole="button"
        accessibilityLabel="Rewind 10 seconds"
      >
        <View style={styles.skipIcon}>
          <RotateCcw size={32} color={Colors.text} />
          <Text style={styles.skipText}>-10</Text>
        </View>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
        onPress={onPlayPause}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <Pause size={30} color={Colors.surface} fill={Colors.surface} />
        ) : (
          <Play size={30} color={Colors.surface} fill={Colors.surface} />
        )}
      </Pressable>

      <Pressable
        style={styles.controlButton}
        onPress={onForward}
        accessibilityRole="button"
        accessibilityLabel="Forward 10 seconds"
      >
        <View style={styles.skipIcon}>
          <RotateCw size={32} color={Colors.text} />
          <Text style={styles.skipText}>+10</Text>
        </View>
      </Pressable>

      <View style={styles.controlButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  skipIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  speedText: {
    fontSize: FontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  skipText: {
    position: "absolute",
    fontSize: 9,
    fontWeight: "600",
    color: Colors.text,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
