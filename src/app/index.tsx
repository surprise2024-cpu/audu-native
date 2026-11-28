import { CircleHelp, Mic } from "lucide-react-native";
import { useState } from "react";

import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import VoiceNoteCard from "@/components/VoiceNoteCard";
import { sampleRecordings } from "@/data/sampleRecordings";

import { SafeAreaView } from "react-native-safe-area-context";

import SearchInput from "@/components/SearchInput";
import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const [recordings, setRecordings] = useState(sampleRecordings);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerButton} />

        <Text style={styles.logo}>audu.</Text>

        <Pressable
          style={styles.headerButton}
          accessibilityRole="button"
          accessibilityLabel="Help and support"
        >
          <CircleHelp size={24} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.title}>Your recordings</Text>

          <Text style={styles.subtitle}>Capture what matters.</Text>
        </View>

        <SearchInput value={search} onChangeText={setSearch} />

        <FlatList
          style={styles.recordings}
          contentContainerStyle={styles.recordingList}
          data={recordings}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <VoiceNoteCard
              note={item}
              onPlay={() => {}}
              onMenuPress={() => {}}
            />
          )}
        />
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.recordButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="New recording"
        >
          <Mic size={28} color={Colors.surface} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  headerButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: -1.5,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
  heading: {
    gap: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  recordings: {
    flex: 1,
  },
  recordingList: {
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
    paddingHorizontal: 2,
    paddingTop: 2,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  recordButton: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  pressed: {
    opacity: 0.8,
  },
});
