import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../theme";
import { formatCurrency, formatLt, formatPeriodName } from "../../utils/formatting";
import { PERIOD_STATUS_LABELS } from "../../utils/constants";
import { Badge } from "../ui/Badge";

interface PaymentCardProps {
  periodName: string;
  startDate: string;
  endDate: string;
  totalKg: number;
  netAmount: number;
  status: "open" | "calculating" | "closed";
  onPress?: () => void;
}

const statusVariant = {
  open: "success" as const,
  calculating: "warning" as const,
  closed: "neutral" as const,
};

export function PaymentCard({
  periodName,
  startDate,
  endDate,
  totalKg,
  netAmount,
  status,
  onPress,
}: PaymentCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.periodName}>{periodName}</Text>
        <Badge
          label={PERIOD_STATUS_LABELS[status]}
          variant={statusVariant[status]}
        />
      </View>

      <Text style={styles.dates}>
        {formatPeriodName(startDate, endDate)}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.kg}>{formatLt(totalKg)}</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amount}>{formatCurrency(netAmount)}</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textDisabled}
          />
        </View>
      </View>
    </Pressable>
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: spacing.md,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  periodName: {
    ...typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  dates: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kg: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  amount: {
    ...typography.body,
    fontWeight: "800",
    color: colors.primary[700],
  },
});
