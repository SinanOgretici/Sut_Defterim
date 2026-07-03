import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format, subDays } from "date-fns";
import { tr } from "date-fns/locale";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Card } from "../../src/components/ui/Card";
import { Loading } from "../../src/components/ui/Loading";
import { SimpleBarChart } from "../../src/components/ui/SimpleBarChart";
import { useAuth } from "../../src/hooks/useAuth";
import { useAppStore } from "../../src/stores/appStore";
import { useMembers } from "../../src/hooks/useMembers";
import { useTodayEntries, useCooperativeMilkEntries } from "../../src/hooks/useMilkEntries";
import { useCurrentMilkPrice } from "../../src/hooks/useCooperative";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatLt, formatCurrency } from "../../src/utils/formatting";

export default function AdminDashboardScreen() {
  const { profile } = useAuth();
  const cooperative = useAppStore((s) => s.cooperative);
  const today = new Date().toISOString().split("T")[0];
  const weekAgo = subDays(new Date(), 6).toISOString().split("T")[0];

  const { data: members, isLoading: membersLoading } = useMembers();
  const { data: todayEntries, isLoading: entriesLoading } = useTodayEntries(today);
  const { data: milkPrice } = useCurrentMilkPrice();
  const { data: weekEntries } = useCooperativeMilkEntries({
    startDate: weekAgo,
    endDate: today,
  });

  const weekChartData = useMemo(() => {
    const days: { label: string; date: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const dateStr = d.toISOString().split("T")[0];
      days.push({
        label: format(d, "EEE", { locale: tr }).slice(0, 3),
        date: dateStr,
        value: 0,
      });
    }
    weekEntries?.forEach((e: any) => {
      const day = days.find((d) => d.date === e.entry_date);
      if (day) day.value += e.quantity_kg;
    });
    return days;
  }, [weekEntries]);

  if (membersLoading || entriesLoading) return <Loading />;

  const totalMembers = members?.length ?? 0;
  const todayTotalKg =
    todayEntries?.reduce((sum: number, e: any) => sum + e.quantity_kg, 0) ?? 0;
  const todayMemberCount = new Set(todayEntries?.map((e: any) => e.member_id)).size;
  const todayEntryCount = todayEntries?.length ?? 0;

  const weekTotalKg = weekChartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <ScreenWrapper scroll>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark" size={20} color={colors.primary[600]} />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.coopName}>{cooperative?.name}</Text>
            <Text style={styles.role}>Yönetici Paneli · Kod: {cooperative?.code}</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: colors.primary[50] }]}>
            <Ionicons name="people" size={22} color={colors.primary[600]} />
          </View>
          <Text style={styles.statValue}>{totalMembers}</Text>
          <Text style={styles.statLabel}>Toplam Üye</Text>
        </View>

        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: colors.secondary[50] }]}>
            <Ionicons name="checkmark-done" size={22} color={colors.secondary[600]} />
          </View>
          <Text style={styles.statValue}>{todayMemberCount}</Text>
          <Text style={styles.statLabel}>Bugün Kayıt</Text>
        </View>
      </View>

      <Card style={styles.todayCard}>
        <View style={styles.cardTitleRow}>
          <Ionicons name="today-outline" size={16} color={colors.primary[500]} />
          <Text style={styles.cardTitle}>Bugün</Text>
        </View>
        <View style={styles.todayRow}>
          <View style={styles.todayItem}>
            <Text style={styles.todayValue}>{formatLt(todayTotalKg)}</Text>
            <Text style={styles.todayLabel}>Toplam Süt</Text>
          </View>
          <View style={styles.todaySep} />
          <View style={styles.todayItem}>
            <Text style={styles.todayValue}>{todayEntryCount}</Text>
            <Text style={styles.todayLabel}>Kayıt</Text>
          </View>
          <View style={styles.todaySep} />
          <View style={styles.todayItem}>
            <Text style={styles.todayValue}>
              {todayMemberCount}/{totalMembers}
            </Text>
            <Text style={styles.todayLabel}>Üye</Text>
          </View>
        </View>
      </Card>

      {/* Weekly Chart */}
      <Card style={styles.chartCard}>
        <View style={styles.cardTitleRow}>
          <Ionicons name="stats-chart-outline" size={16} color={colors.primary[500]} />
          <Text style={styles.cardTitle}>Son 7 Gün</Text>
          <Text style={styles.chartTotal}>{formatLt(weekTotalKg)}</Text>
        </View>
        <SimpleBarChart
          data={weekChartData}
          unit="lt"
          barColor={colors.primary[400]}
          height={140}
        />
      </Card>

      {milkPrice && (
        <View style={styles.priceRow}>
          <View style={styles.priceChip}>
            <Ionicons name="pricetag-outline" size={14} color={colors.primary[600]} />
            <Text style={styles.priceLabel}>Güncel Süt Fiyatı</Text>
            <Text style={styles.priceValue}>
              ₺{milkPrice.price_per_kg} / lt
            </Text>
          </View>
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  adminBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
  },
  coopName: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  role: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  statValue: {
    ...typography.h3,
    color: colors.primary[700],
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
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
    flex: 1,
  },
  chartTotal: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: colors.primary[700],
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
  todaySep: {
    width: 1,
    height: 40,
    backgroundColor: colors.divider,
  },
  todayValue: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  todayLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  chartCard: {
    marginBottom: spacing.lg,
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
