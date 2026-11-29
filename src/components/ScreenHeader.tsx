import { ArrowLeft, EllipsisVertical } from "lucide-react-native";
import { useRef, type ComponentRef } from "react";

import { Pressable, StyleSheet, Text, View } from "react-native";

import type { MenuPosition } from "@/components/RecordingMenu";
import { Colors } from "@/constants/color";
import { FontSize, Spacing } from "@/constants/theme";

type ScreenHeaderProps = {
  title: string;
  onBack: () => void;
  onMenuPress?: (position: MenuPosition) => void;
};

export default function ScreenHeader({
  title,
  onBack,
  onMenuPress,
}: ScreenHeaderProps) {
  const menuButtonRef = useRef<ComponentRef<typeof Pressable>>(null);

  function handleMenuPress() {
    menuButtonRef.current?.measureInWindow((x, y, width, height) => {
      onMenuPress?.({
        x,
        y,
        width,
        height,
      });
    });
  }

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onBack}
        style={styles.iconButton}
        accessibilityRole="button"
        accessibilityLabel="Go Back"
      >
        <ArrowLeft size={24} color={Colors.text} />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      {onMenuPress ? (
        <Pressable
          ref={menuButtonRef}
          onPress={handleMenuPress}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="More options"
        >
          <EllipsisVertical size={24} color={Colors.text} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
  },
  title: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
});
