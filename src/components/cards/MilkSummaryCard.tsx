import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../theme";
import { formatCurrency, formatLt } from "../../utils/formatting";

interface MilkSummaryCardProps {
  title: string;
  totalKg: number;
  grossAmount: number;
  totalDeductions: number;
  netAmount: number;
  style?: ViewStyle;
}

export function MilkSummaryCard({
  title,
  totalKg,
  grossAmount,
  totalDeductions,
  netAmount,
  style,
}: MilkSummaryCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.titleRow}>
        <Ionicons name="analytics-outline" size={18} color={colors.primary[500]} />
        <Text style={styles.title}>{title}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Toplam Süt</Text>
        <Text style={styles.value}>{formatLt(totalKg)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Brüt Tutar</Text>
        <Text style={styles.value}>{formatCurrency(grossAmount)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Kesintiler</Text>
        <Text style={[styles.value, styles.deduction]}>
          -{formatCurrency(totalDeductions)}
        </Text>
      </View>

      <View style={styles.netRow}>
        <Text style={styles.netLabel}>Net Alacak</Text>
        <Text style={styles.netValue}>{formatCurrency(netAmount)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.label,
    color: colors.textSecondary,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  deduction: {
    color: colors.error,
  },
  netRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primary[50],
    marginTop: spacing.md,
    marginHorizontal: -spacing.xl,
    marginBottom: -spacing.xl,
    padding: spacing.xl,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  netLabel: {
    ...typography.body,
    fontWeight: "700",
    color: colors.primary[800],
  },
  netValue: {
    ...typography.h4,
    color: colors.primary[700],
  },
});
