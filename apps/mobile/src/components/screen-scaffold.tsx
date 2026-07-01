import type React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useReducedMotionSetting } from "../hooks/use-reduced-motion-setting";
import { appColors } from "../theme/colors";

type ContentSection = {
  items: string[];
  title: string;
};

type ScreenScaffoldProps = {
  eyebrow: string;
  primaryAction: string;
  secondaryAction: string;
  sections: ContentSection[];
  summary: string;
  title: string;
};

export function ScreenScaffold({
  eyebrow,
  primaryAction,
  secondaryAction,
  sections,
  summary,
  title,
}: ScreenScaffoldProps): React.ReactElement {
  const reducedMotion = useReducedMotionSetting();

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.summary}>{summary}</Text>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>{primaryAction}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>{secondaryAction}</Text>
          </Pressable>
        </View>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.items.map((item) => (
            <View key={item} style={styles.row}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.dot} />
              <Text style={styles.rowText}>{item}</Text>
            </View>
          ))}
        </View>
      ))}

      <Text style={styles.motionNote}>
        Reduced motion {reducedMotion ? "enabled" : "ready"}; non-essential animations stay optional.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 18,
  },
  container: {
    backgroundColor: appColors.background,
    flex: 1,
  },
  content: {
    gap: 14,
    padding: 20,
    paddingBottom: 36,
  },
  dot: {
    backgroundColor: appColors.accent,
    borderRadius: 4,
    height: 8,
    marginTop: 7,
    width: 8,
  },
  eyebrow: {
    color: appColors.secondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0,
    textTransform: "uppercase",
  },
  hero: {
    backgroundColor: appColors.surface,
    borderColor: appColors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  motionNote: {
    color: appColors.mutedText,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  primaryButton: {
    backgroundColor: appColors.primary,
    borderRadius: 8,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: appColors.onPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  row: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
  },
  rowText: {
    color: appColors.text,
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  secondaryButton: {
    backgroundColor: appColors.surface,
    borderColor: appColors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: appColors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  section: {
    backgroundColor: appColors.surface,
    borderColor: appColors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  sectionTitle: {
    color: appColors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  summary: {
    color: appColors.mutedText,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  title: {
    color: appColors.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: 0,
    lineHeight: 36,
    marginTop: 8,
  },
});
