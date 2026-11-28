import { Trash2 } from "lucide-react-native";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import Button from "@/components/Button";
import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

type ConfirmModalProps = {
  visible: boolean;
  mode: "delete" | "discard";
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmModal({
  visible,
  mode,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const isDelete = mode === "delete";

  function handleCancel() {
    if (!loading) {
      onCancel();
    }
  }

  function handleConfirm() {
    if (!loading) {
      onConfirm();
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleCancel}
          accessible={false}
        />

        <View style={styles.container} accessibilityViewIsModal>
          <View style={styles.iconContainer}>
            <Trash2 size={26} color={Colors.danger} />
          </View>

          <Text style={styles.title}>
            {isDelete ? "Delete recording?" : "Discard recording?"}
          </Text>

          <Text style={styles.description}>
            {isDelete
              ? "This recording will be permanently deleted."
              : "Your unsaved recording will be lost."}
          </Text>

          <View style={styles.actions}>
            <Button
              title="Cancel"
              variant="secondary"
              onPress={handleCancel}
              disabled={loading}
              style={styles.button}
            />

            <Button
              title={isDelete ? "Delete" : "Discard"}
              variant="danger"
              onPress={handleConfirm}
              loading={loading}
              style={styles.button}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  container: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: "center",
    gap: Spacing.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Colors.dangerLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  actions: {
    width: "100%",
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  button: {
    flex: 1,
  },
});
