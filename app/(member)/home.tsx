import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Card } from "../../src/components/ui/Card";
import { MilkSummaryCard } from "../../src/components/cards/MilkSummaryCard";
import { Loading } from "../../src/components/ui/Loading";
import { useAuth } from "../../src/hooks/useAuth";
import { useAppStore } from "../../src/stores/appStore";
import { useMemberMilkEntries } from "../../src/hooks/useMilkEntries";
import { useDeductionTypes, useCurrentMilkPrice } from "../../src/hooks/useCooperative";
import { useCollectorLocations } from "../../src/hooks/useCollectorLocation";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatLt, formatTimeAgo, formatDayWithWeekday } from "../../src/utils/formatting";
import { calculatePeriodSummary } from "../../src/utils/calculations";

export default function MemberHomeScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const cooperative = useAppStore((s) => s.cooperative);

  const today = new Date().toISOString().split("T")[0];
  const monthStart = `${today.slice(0, 8)}01`;
  const dayOfMonth = new Date().getDate();
  const periodStart = dayOfMonth <= 15 ? monthStart : `${today.slice(0, 8)}16`;

  const { data: entries, isLoading } = useMemberMilkEntries({
    startDate: periodStart,
    endDate: today,
  });
  const { data: deductionTypes } = useDeductionTypes();
  const { data: milkPrice } = useCurrentMilkPrice();
  const { data: collectorLocations } = useCollectorLocations();

  if (isLoading) return <Loading />;

  const todayEntries = entries?.filter((e) => e.entry_date === today) ?? [];
  const morningEntry = todayEntries.find((e) => e.entry_type === "morning");
  const eveningEntry = todayEntries.find((e) => e.entry_type === "evening");
  const todayTotalKg =
    (morningEntry?.quantity_kg ?? 0) + (eveningEntry?.quantity_kg ?? 0);

  const todayNotes = todayEntries
    .filter((e) => e.notes && e.notes.trim().length > 0)
    .map((e) => ({
      type: e.entry_type === "morning" ? "Sabah" : "Akşam",
      note: e.notes!,
    }));

  const periodSummary = calculatePeriodSummary(
    entries ?? [],
    deductionTypes ?? []
  );

  const nearestCollector = collectorLocations?.[0];

  return (
    <ScreenWrapper scroll>
      <View style={styles.greeting}>
        <View style={styles.greetRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {profile?.full_name?.charAt(0)?.toUpperCase() ?? "?"}
            </Text>
          </View>
          <View style={styles.greetInfo}>
            <Text style={styles.hello}>
              Hoş geldin, {profile?.full_name?.split(" ")[0]}
            </Text>
            <Text style={styles.coopName}>
              {cooperative?.name} · Kod: {cooperative?.code}
            </Text>
          </View>
        </View>
      </View>

      <Card style={styles.todayCard}>
        <View style={styles.cardTitleRow}>
          <Ionicons name="today-outline" size={16} color={colors.primary[500]} />
          <Text style={styles.cardTitle}>Bugün</Text>
        </View>
        <View style={styles.todayRow}>
          <View style={styles.todayItem}>
            <View style={[styles.dotIndicator, { backgroundColor: colors.secondary[400] }]} />
            <Text style={styles.todayLabel}>Sabah</Text>
            <Text style={styles.todayValue}>
              {morningEntry ? formatLt(morningEntry.quantity_kg) : "--"}
            </Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.todayItem}>
            <View style={[styles.dotIndicator, { backgroundColor: colors.primary[400] }]} />
            <Text style={styles.todayLabel}>Akşam</Text>
            <Text style={styles.todayValue}>
              {eveningEntry ? formatLt(eveningEntry.quantity_kg) : "--"}
            </Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.todayItem}>
            <View style={[styles.dotIndicator, { backgroundColor: colors.primary[600] }]} />
            <Text style={styles.todayLabel}>Toplam</Text>
            <Text style={[styles.todayValue, styles.todayTotal]}>
              {formatLt(todayTotalKg)}
            </Text>
          </View>
        </View>
      </Card>

      {todayNotes.length > 0 && (
        <Card style={styles.noteCard}>
          <View style={styles.noteHeader}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.primary[500]} />
            <Text style={styles.noteTitle}>Toplayıcı Notu</Text>
            <Text style={styles.noteDate}>{formatDayWithWeekday(today)}</Text>
          </View>
          {todayNotes.map((n, idx) => (
            <View key={idx} style={styles.noteItem}>
              <Text style={styles.noteType}>{n.type}:</Text>
              <Text style={styles.noteText}>{n.note}</Text>
            </View>
          ))}
        </Card>
      )}

      <MilkSummaryCard
        title={`Bu Dönem (${periodStart.slice(8, 10)}-${today.slice(8, 10)} ${new Date().toLocaleDateString("tr-TR", { month: "long" })})`}
        totalKg={periodSummary.total_milk_kg}
        grossAmount={periodSummary.gross_amount}
        totalDeductions={periodSummary.total_deductions}
        netAmount={periodSummary.net_amount}
        style={styles.summaryCard}
      />

      {nearestCollector && (
        <Card
          style={styles.collectorCard}
          onPress={() => router.push("/(member)/collector-map")}
        >
          <View style={styles.cardTitleRow}>
            <Ionicons name="car-outline" size={16} color={colors.primary[500]} />
            <Text style={styles.cardTitle}>Toplayıcı</Text>
          </View>
          <Text style={styles.collectorName}>
            {nearestCollector.collector_name}
          </Text>
          <Text style={styles.collectorMeta}>
            {formatTimeAgo(nearestCollector.recorded_at)}
          </Text>
        </Card>
      )}

      {milkPrice && (
        <View style={styles.priceRow}>
          <View style={styles.priceChip}>
            <Ionicons name="pricetag-outline" size={14} color={colors.primary[600]} />
            <Text style={styles.priceLabel}>Güncel Süt Fiyatı</Text>
            <Text style={styles.priceValue}>₺{milkPrice.price_per_kg}/lt</Text>
          </View>
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  greeting: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  greetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[100],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...typography.h4,
    color: colors.primary[700],
  },
  greetInfo: {
    flex: 1,
  },
  hello: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  coopName: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  todayCard: {
    marginBottom: spacing.lg,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.label,
    color: colors.textSecondary,
  },
  todayRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  todayItem: {
    alignItems: "center",
    flex: 1,
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: spacing.xs,
  },
  separator: {
    width: 1,
    height: 40,
    backgroundColor: colors.divider,
  },
  todayLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  todayValue: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  todayTotal: {
    color: colors.primary[700],
  },
  noteCard: {
    marginBottom: spacing.lg,
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[100],
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  noteTitle: {
    ...typography.label,
    color: colors.primary[800],
    flex: 1,
  },
  noteDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  noteItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  noteType: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: colors.primary[700],
  },
  noteText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
    fontStyle: "italic",
  },
  summaryCard: {
    marginBottom: spacing.lg,
  },
  collectorCard: {
    marginBottom: spacing.lg,
  },
  collectorName: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  collectorMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  priceRow: {
    alignItems: "center",
    paddingVertical: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  priceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  priceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  priceValue: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
  },
});
