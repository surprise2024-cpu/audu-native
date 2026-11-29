import { StyleSheet } from "react-native";

import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

export const recordingStyles = StyleSheet.create({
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
