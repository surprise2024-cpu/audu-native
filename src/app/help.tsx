import { useRouter } from "expo-router";
import { useState } from "react";

import {
    ChevronDown,
    ChevronRight,
    ChevronUp,
    Database,
    FolderOpen,
    MessageSquare,
    Mic,
    Share2,
} from "lucide-react-native";

import {
    Alert,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ScreenHeader";

import { Colors } from "@/constants/color";
import { FontSize, Radius, Spacing } from "@/constants/theme";

const SUPPORT_EMAIL = "surprise2024@gmail.com";
const APP_VERSION = "1.0.0";

const faqItems = [
  {
    id: "recording",
    title: "Recording a voice note",
    icon: Mic,
    answer:
      "Tap the microphone button on the home screen to start recording. You can pause, resume or stop your recording. Once stopped, enter a name or save using the automatically generated name.",
  },
  {
    id: "managing",
    title: "Managing recordings",
    icon: FolderOpen,
    answer:
      "Use the search bar to find recordings by name. Tap the three-dot menu beside a recording to rename, share or delete it. Tap the play button to listen to your recording.",
  },
  {
    id: "sharing",
    title: "Sharing recordings",
    icon: Share2,
    answer:
      "Tap the three-dot menu beside a recording and select Share. Choose an available application to share your audio file.",
  },
  {
    id: "storage",
    title: "Storage and offline access",
    icon: Database,
    answer:
      "Recordings are stored locally on your device. You can record, play and manage your voice notes without an internet connection. Uninstalling the application may remove your saved recordings.",
  },
];

export default function HelpScreen() {
  const router = useRouter();

  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  function handleToggleFaq(id: string) {
    setExpandedFaq((previous) => (previous === id ? null : id));
  }

  async function handleSendFeedback() {
    const subject = encodeURIComponent("Audu Native - Feedback");

    const body = encodeURIComponent(
      `Hello,\n\nI would like to provide feedback about Audu Native.\n\nMy feedback:\n\n\nApp version: ${APP_VERSION}`,
    );

    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "Unable to open email",
        `Please send your feedback directly to ${SUPPORT_EMAIL}.`,
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Help & Support" onBack={() => router.back()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently asked questions</Text>

          <View style={styles.card}>
            {faqItems.map((item, index) => {
              const Icon = item.icon;
              const isExpanded = expandedFaq === item.id;

              return (
                <View key={item.id}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.faqItem,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleToggleFaq(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                    accessibilityState={{
                      expanded: isExpanded,
                    }}
                  >
                    <Icon size={20} color={Colors.primary} />

                    <Text style={styles.faqTitle}>{item.title}</Text>

                    {isExpanded ? (
                      <ChevronUp size={18} color={Colors.textSecondary} />
                    ) : (
                      <ChevronDown size={18} color={Colors.textSecondary} />
                    )}
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.answerContainer}>
                      <Text style={styles.answer}>{item.answer}</Text>
                    </View>
                  )}

                  {index < faqItems.length - 1 && (
                    <View style={styles.divider} />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Feedback</Text>

          <Pressable
            style={({ pressed }) => [
              styles.card,
              styles.feedbackCard,
              pressed && styles.pressed,
            ]}
            onPress={handleSendFeedback}
            accessibilityRole="button"
            accessibilityLabel="Send feedback"
          >
            <View style={styles.feedbackIcon}>
              <MessageSquare size={22} color={Colors.primary} />
            </View>

            <View style={styles.feedbackContent}>
              <Text style={styles.feedbackTitle}>Send feedback</Text>

              <Text style={styles.feedbackDescription}>
                Help us improve your experience.
              </Text>
            </View>

            <ChevronRight size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.version}>Version {APP_VERSION}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.xxl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  faqItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  faqTitle: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: "500",
    color: Colors.text,
  },
  answerContainer: {
    paddingLeft: Spacing.lg + 20 + Spacing.md,
    paddingRight: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  answer: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  feedbackCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  feedbackIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  feedbackTitle: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.text,
  },
  feedbackDescription: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingTop: Spacing.xl,
  },
  version: {
    fontSize: FontSize.xs,
    color: Colors.placeholder,
  },
  pressed: {
    opacity: 0.7,
  },
});
