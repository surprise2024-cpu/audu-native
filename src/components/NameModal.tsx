import { useState } from "react";

import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Button from "@/components/Button";
import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

import { voiceNoteNameSchema } from "@/schemas/voiceNoteSchema";

type NameModalProps = {
  visible: boolean;
  mode: "save" | "rename";
  initialName?: string;
  defaultName?: string;
  loading?: boolean;
  onCancel: () => void;
  onSave: (name: string) => void;
};

export default function NameModal(props: NameModalProps) {
  if (!props.visible) return null;

  return (
    <NameModalContent
      key={`${props.mode}-${props.initialName ?? ""}`}
      {...props}
    />
  );
}

function NameModalContent({
  visible,
  mode,
  initialName = "",
  defaultName = "note-1",
  loading = false,
  onCancel,
  onSave,
}: NameModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const isRename = mode === "rename";

  function handleSave() {
    if (loading) return;

    const result = voiceNoteNameSchema.safeParse(name);

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    const finalName = result.data || (isRename ? initialName : defaultName);

    setError("");
    onSave(finalName);
  }

  function handleCancel() {
    if (!loading) {
      onCancel();
    }
  }

  function handleChangeText(value: string) {
    setName(value);

    if (error) {
      setError("");
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleCancel}
          accessible={false}
        />
        <View style={styles.container} accessibilityViewIsModal>
          <Text style={styles.title}>
            {isRename ? "Rename recording" : "Save recording"}
          </Text>

          <Text style={styles.description}>
            {isRename
              ? "Enter a new name for your recording"
              : "Give your recording a name"}
          </Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.input,
                isFocused && styles.focused,
                error ? styles.inputError : undefined,
              ]}
              value={name}
              onChangeText={handleChangeText}
              placeholder={isRename ? initialName : defaultName}
              placeholderTextColor={Colors.placeholder}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              editable={!loading}
              autoCapitalize="sentences"
              returnKeyType="done"
              onSubmitEditing={handleSave}
              accessibilityLabel="Recording name"
            />
            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}
          </View>
          <View style={styles.actions}>
            <Button
              title="Cancel"
              variant="secondary"
              onPress={handleCancel}
              disabled={loading}
              style={styles.button}
            />
            <Button
              title="Save"
              onPress={handleSave}
              loading={loading}
              style={styles.button}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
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
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: "600",
    color: Colors.text,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  inputContainer: {
    gap: Spacing.xs,
    marginVertical: Spacing.xs,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  focused: {
    borderColor: Colors.primary,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  error: {
    fontSize: FontSize.xs,
    color: Colors.danger,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  button: {
    flex: 1,
  },
});
