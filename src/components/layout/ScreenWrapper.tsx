import React from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";

interface ScreenWrapperProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  padding?: boolean;
  avoidKeyboard?: boolean;
}

export function ScreenWrapper({
  children,
  scroll = false,
  style,
  padding = true,
  avoidKeyboard = true,
}: ScreenWrapperProps) {
  const content = (
    <View style={[styles.content, padding && styles.padding, style]}>
      {children}
    </View>
  );

  const background = (
    <>
      {/* Soft upper glow - very large and faded so no visible edge */}
      <View style={styles.bgGlow} />
      {/* Decorative circle top-right */}
      <View style={styles.bgCircle1} />
      {/* Decorative circle mid-left */}
      <View style={styles.bgCircle2} />
    </>
  );

  if (scroll) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        {background}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {content}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      {background}
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F6FDF9",
  },
  flex: {
    flex: 1,
  },
  bgGlow: {
    position: "absolute",
    top: -200,
    left: -100,
    right: -100,
    height: 600,
    borderRadius: 300,
    backgroundColor: colors.primary[100],
    opacity: 0.22,
  },
  bgCircle1: {
    position: "absolute",
    top: 80,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primary[200],
    opacity: 0.12,
  },
  bgCircle2: {
    position: "absolute",
    top: 340,
    left: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.primary[300],
    opacity: 0.07,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
  },
  padding: {
    paddingHorizontal: spacing.xl,
  },
});
