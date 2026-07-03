import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../theme";
import { formatCurrency, formatLt, formatDayWithWeekday } from "../../utils/formatting";

interface DailyEntryCardProps {
  date: string;
  morningKg?: number;
  eveningKg?: number;
  morningAmount?: number;
  eveningAmount?: number;
  morningNote?: string;
  eveningNote?: string;
  totalKg: number;
  totalAmount: number;
}

export function DailyEntryCard({
  date,
  morningKg,
  eveningKg,
  morningAmount,
  eveningAmount,
  morningNote,
  eveningNote,
  totalKg,
  totalAmount,
}: DailyEntryCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.date}>{formatDayWithWeekday(date)}</Text>

      <View style={styles.entries}>
        <View style={styles.entryRow}>
          <View style={styles.entryLeft}>
            <View style={[styles.dot, { backgroundColor: colors.secondary[400] }]} />
            <Text style={styles.entryLabel}>Sabah</Text>
          </View>
          {morningKg !== undefined ? (
            <View style={styles.entryRight}>
              <Text style={styles.entryKg}>{formatLt(morningKg)}</Text>
              {morningAmount !== undefined && (
                <Text style={styles.entryAmount}>{formatCurrency(morningAmount)}</Text>
              )}
            </View>
          ) : (
            <Text style={styles.noEntry}>--</Text>
          )}
        </View>
        {morningNote ? (
          <View style={styles.noteRow}>
            <Ionicons name="chatbubble-outline" size={11} color={colors.primary[400]} />
            <Text style={styles.noteText}>{morningNote}</Text>
          </View>
        ) : null}

        <View style={styles.entryRow}>
          <View style={styles.entryLeft}>
            <View style={[styles.dot, { backgroundColor: colors.primary[400] }]} />
            <Text style={styles.entryLabel}>Akşam</Text>
          </View>
          {eveningKg !== undefined ? (
            <View style={styles.entryRight}>
              <Text style={styles.entryKg}>{formatLt(eveningKg)}</Text>
              {eveningAmount !== undefined && (
                <Text style={styles.entryAmount}>{formatCurrency(eveningAmount)}</Text>
              )}
            </View>
          ) : (
            <Text style={styles.noEntry}>--</Text>
          )}
        </View>
        {eveningNote ? (
          <View style={styles.noteRow}>
            <Ionicons name="chatbubble-outline" size={11} color={colors.primary[400]} />
            <Text style={styles.noteText}>{eveningNote}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Toplam</Text>
        <Text style={styles.totalKg}>{formatLt(totalKg)}</Text>
        <Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  date: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  entries: {
    gap: spacing.sm,
  },
  entryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  entryLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  entryRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  entryKg: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: colors.textPrimary,
    minWidth: 60,
    textAlign: "right",
  },
  entryAmount: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    minWidth: 80,
    textAlign: "right",
  },
  noEntry: {
    ...typography.bodySmall,
    color: colors.textDisabled,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.xl,
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  noteText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontStyle: "italic",
    flex: 1,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  totalLabel: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: colors.textSecondary,
    flex: 1,
  },
  totalKg: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
    minWidth: 60,
    textAlign: "right",
    marginRight: spacing.md,
  },
  totalAmount: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
    minWidth: 80,
    textAlign: "right",
  },
});
