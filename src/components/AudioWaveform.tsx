import { StyleSheet, View } from "react-native";

import { Colors } from "@/constants/color";

type AudioWaveformProps = {
  levels?: number[];
  height?: number;
  barCount?: number;
  color?: string;
};

export default function AudioWaveform({
  levels = [],
  height = 100,
  barCount = 28,
  color = Colors.primary,
}: AudioWaveformProps) {
  const recentLevels = levels.slice(-barCount);

  const bars = [
    ...Array<number>(Math.max(0, barCount - recentLevels.length)).fill(0),
    ...recentLevels,
  ];

  return (
    <View style={[styles.container, { height }]} accessible={false}>
      {bars.map((level, index) => {
        const normalizedLevel = Math.max(0, Math.min(1, level));

        const barHeight = Math.max(4, normalizedLevel * height);

        return (
          <View
            key={index}
            style={[
              styles.bar,
              {
                height: barHeight,
                backgroundColor: color,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  bar: {
    flex: 1,
    maxWidth: 5,
    borderRadius: 999,
  },
});
