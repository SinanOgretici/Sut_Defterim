import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, typography, spacing, borderRadius } from "../../theme";

type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: "rgba(16, 185, 129, 0.12)", text: colors.success },
  warning: { bg: "rgba(245, 158, 11, 0.12)", text: colors.secondary[700] },
  error: { bg: "rgba(239, 68, 68, 0.10)", text: colors.error },
  info: { bg: "rgba(6, 182, 212, 0.12)", text: colors.info },
  neutral: { bg: "rgba(120, 113, 108, 0.10)", text: colors.neutral[600] },
};

export function Badge({ label, variant = "neutral" }: BadgeProps) {
  const { bg, text } = variantStyles[variant];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: borderRadius.full,
    alignSelf: "flex-start",
  },
  text: {
    ...typography.caption,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
