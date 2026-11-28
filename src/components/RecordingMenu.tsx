import { Pencil, Share2, Trash2 } from "lucide-react-native";

import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

export type MenuPosition = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type RecordingMenuProps = {
  visible: boolean;
  position: MenuPosition | null;
  onClose: () => void;
  onRename: () => void;
  onShare: () => void;
  onDelete: () => void;
};

const MENU_WIDTH = 160;
const MENU_HEIGHT = 146;

export default function RecordingMenu({
  visible,
  position,
  onClose,
  onRename,
  onShare,
  onDelete,
}: RecordingMenuProps) {
  const { width, height } = useWindowDimensions();

  if (!position) return null;

  const left = Math.max(
    Spacing.md,
    Math.min(
      position.x + position.width - MENU_WIDTH,
      width - MENU_WIDTH - Spacing.md,
    ),
  );

  const below = position.y + position.height;

  const top =
    below + MENU_HEIGHT + Spacing.md <= height
      ? below
      : Math.max(Spacing.md, position.y - MENU_HEIGHT);

  function handleAction(action: () => void) {
    onClose();
    action();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
        />

        <View style={[styles.menu, { top, left }]} accessibilityViewIsModal>
          <Pressable
            style={({ pressed }) => [
              styles.menuItem,
              pressed && styles.pressed,
            ]}
            onPress={() => handleAction(onRename)}
            accessibilityRole="button"
            accessibilityLabel="Rename recording"
          >
            <Pencil size={18} color={Colors.text} />
            <Text style={styles.menuText}>Rename</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.menuItem,
              pressed && styles.pressed,
            ]}
            onPress={() => handleAction(onShare)}
            accessibilityRole="button"
            accessibilityLabel="Share recording"
          >
            <Share2 size={18} color={Colors.text} />
            <Text style={styles.menuText}>Share</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.menuItem,
              pressed && styles.pressed,
            ]}
            onPress={() => handleAction(onDelete)}
            accessibilityRole="button"
            accessibilityLabel="Delete recording"
          >
            <Trash2 size={18} color={Colors.danger} />

            <Text style={[styles.menuText, styles.dangerText]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  menu: {
    position: "absolute",
    width: MENU_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 6,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  menuItem: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    borderRadius: Radius.md,
  },
  menuText: {
    fontSize: FontSize.sm,
    fontWeight: "500",
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  dangerText: {
    color: Colors.danger,
  },
  pressed: {
    backgroundColor: Colors.secondary,
  },
});
