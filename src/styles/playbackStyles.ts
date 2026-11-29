import { StyleSheet } from "react-native";

import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

export const playbackStyles = StyleSheet.create({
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
