import React, { useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { Modal } from "../../src/components/ui/Modal";
import { Badge } from "../../src/components/ui/Badge";
import { useMyPaymentSummaries, usePaymentDeductions } from "../../src/hooks/usePayments";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatLt, formatCurrency, formatPeriodName } from "../../src/utils/formatting";
import { PERIOD_STATUS_LABELS, CALCULATION_TYPE_LABELS } from "../../src/utils/constants";
import { MemberPaymentSummary, PaymentPeriod } from "../../src/types/database.types";

interface SummaryWithPeriod extends MemberPaymentSummary {
  payment_period: PaymentPeriod;
}

export default function PaymentsScreen() {
  const { data: summaries, isLoading } = useMyPaymentSummaries();
  const [selectedSummary, setSelectedSummary] = useState<SummaryWithPeriod | null>(null);
  const { data: deductions } = usePaymentDeductions(selectedSummary?.id ?? "");

  if (isLoading) return <Loading />;

  const statusVariant: Record<string, "success" | "warning" | "neutral"> = {
    open: "success",
    calculating: "warning",
    closed: "neutral",
  };

  return (
    <ScreenWrapper padding={false}>
      <Header title="Ödeme Dönemleri" />

      {!summaries?.length ? (
        <EmptyState
          icon="wallet-outline"
          title="Henüz Ödeme Yok"
          description="Ödeme dönemleri oluşturulduğunda burada görünecek."
        />
      ) : (
        <FlatList
          data={summaries}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }: { item: any }) => {
            const period: PaymentPeriod | undefined = item.payment_period;
            return (
              <Card
                style={styles.paymentCard}
                onPress={() => setSelectedSummary(item as SummaryWithPeriod)}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.periodName}>
                      {period?.name ?? "Dönem"}
                    </Text>
                    <Text style={styles.periodDates}>
                      {period
                        ? formatPeriodName(period.start_date, period.end_date)
                        : ""}
                    </Text>
                  </View>
                  <Badge
                    label={PERIOD_STATUS_LABELS[period?.status ?? "open"]}
                    variant={statusVariant[period?.status ?? "open"]}
                  />
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Toplam Süt</Text>
                    <Text style={styles.statValue}>{formatLt(item.total_milk_kg)}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Net Ödeme</Text>
                    <Text style={[styles.statValue, { color: colors.primary[700] }]}>
                      {formatCurrency(item.net_amount)}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          }}
        />
      )}

      {/* Payment Detail Modal */}
      <Modal
        visible={!!selectedSummary}
        onClose={() => setSelectedSummary(null)}
        title={selectedSummary?.payment_period?.name ?? "Ödeme Detayı"}
      >
        {selectedSummary && (
          <View>
            <View style={styles.detailGrid}>
              <View style={styles.detailItem}>
                <Ionicons name="water-outline" size={20} color={colors.primary[500]} />
                <Text style={styles.detailValue}>
                  {formatLt(selectedSummary.total_milk_kg)}
                </Text>
                <Text style={styles.detailLabel}>Toplam Süt</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="document-text-outline" size={20} color={colors.secondary[500]} />
                <Text style={styles.detailValue}>
                  {selectedSummary.total_entries}
                </Text>
                <Text style={styles.detailLabel}>Kayıt</Text>
              </View>
            </View>

            <View style={styles.amountSection}>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Brüt Tutar</Text>
                <Text style={styles.amountValue}>
                  {formatCurrency(selectedSummary.gross_amount)}
                </Text>
              </View>

              {deductions?.map((d: any) => (
                <View key={d.id} style={styles.deductionRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.deductionName}>
                      {d.deduction_type?.name ?? "Kesinti"}
                    </Text>
                    <Text style={styles.deductionMeta}>
                      {d.calculation_type === "percentage"
                        ? `%${d.rate_or_amount}`
                        : formatCurrency(d.rate_or_amount)}
                    </Text>
                  </View>
                  <Text style={styles.deductionAmount}>
                    -{formatCurrency(d.calculated_amount)}
                  </Text>
                </View>
              ))}

              <View style={styles.totalRow}>
                <Text style={styles.totalDeductionLabel}>Toplam Kesinti</Text>
                <Text style={styles.totalDeductionValue}>
                  -{formatCurrency(selectedSummary.total_deductions)}
                </Text>
              </View>

              <View style={styles.netRow}>
                <Text style={styles.netLabel}>Net Ödenecek</Text>
                <Text style={styles.netValue}>
                  {formatCurrency(selectedSummary.net_amount)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  paymentCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  periodName: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  periodDates: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.primary[100],
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statValue: {
    ...typography.h4,
    color: colors.textPrimary,
    marginTop: 2,
  },
  detailGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  detailItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.primary[50],
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  detailValue: {
    ...typography.h4,
    color: colors.primary[700],
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  amountSection: {
    gap: spacing.sm,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  amountLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  amountValue: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  deductionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  deductionName: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  deductionMeta: {
    ...typography.caption,
    color: colors.textDisabled,
    marginTop: 1,
  },
  deductionAmount: {
    ...typography.bodySmall,
    fontWeight: "600",
    color: colors.error,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  totalDeductionLabel: {
    ...typography.bodySmall,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  totalDeductionValue: {
    ...typography.body,
    fontWeight: "600",
    color: colors.error,
  },
  netRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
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
