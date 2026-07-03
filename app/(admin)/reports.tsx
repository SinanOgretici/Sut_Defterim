import React, { useState } from "react";
import { View, Text, FlatList, StyleSheet, Alert, Pressable } from "react-native";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Badge } from "../../src/components/ui/Badge";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { Modal } from "../../src/components/ui/Modal";
import {
  usePaymentPeriods,
  usePeriodPaymentSummaries,
  useCreatePaymentPeriod,
  useUpdatePaymentPeriodStatus,
  useSaveMemberPaymentSummary,
  useSavePaymentDeductions,
  useClearPeriodCalculations,
} from "../../src/hooks/usePayments";
import { useMembers } from "../../src/hooks/useMembers";
import { useDeductionTypes } from "../../src/hooks/useCooperative";
import { useAuthStore } from "../../src/stores/authStore";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatLt, formatCurrency, formatPeriodName } from "../../src/utils/formatting";
import { calculatePeriodSummary } from "../../src/utils/calculations";
import { PERIOD_STATUS_LABELS } from "../../src/utils/constants";
import { PaymentPeriod, MilkEntry } from "../../src/types/database.types";
import * as exportService from "../../src/services/export.service";
import * as milkService from "../../src/services/milk.service";
import { DatePickerInput } from "../../src/components/ui/DatePickerInput";

export default function AdminReportsScreen() {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPeriod, setNewPeriod] = useState({
    name: "",
    period_type: "monthly" as "biweekly" | "monthly",
    start_date: "",
    end_date: "",
  });

  const { profile } = useAuthStore();
  const { data: periods, isLoading } = usePaymentPeriods();
  const { data: summaries, isLoading: summariesLoading } =
    usePeriodPaymentSummaries(selectedPeriodId ?? "");
  const { data: members } = useMembers();
  const { data: deductionTypes } = useDeductionTypes();

  const createPeriod = useCreatePaymentPeriod();
  const updateStatus = useUpdatePaymentPeriodStatus();
  const saveSummary = useSaveMemberPaymentSummary();
  const saveDeductions = useSavePaymentDeductions();
  const clearPeriodCalculations = useClearPeriodCalculations();

  if (isLoading) return <Loading />;

  const selectedPeriod = periods?.find((p: PaymentPeriod) => p.id === selectedPeriodId);

  const totalKg =
    summaries?.reduce((sum: number, s: any) => sum + Number(s.total_milk_kg ?? 0), 0) ?? 0;
  const totalGross =
    summaries?.reduce((sum: number, s: any) => sum + Number(s.gross_amount ?? 0), 0) ?? 0;
  const totalDeductions =
    summaries?.reduce((sum: number, s: any) => sum + Number(s.total_deductions ?? 0), 0) ?? 0;
  const totalNet =
    summaries?.reduce((sum: number, s: any) => sum + Number(s.net_amount ?? 0), 0) ?? 0;

  const statusVariant = {
    open: "success" as const,
    calculating: "warning" as const,
    closed: "neutral" as const,
  };

  const handleCreatePeriod = async () => {
    if (!newPeriod.name || !newPeriod.start_date || !newPeriod.end_date) {
      Alert.alert("Hata", "Tum alanlari doldurun");
      return;
    }

    if (newPeriod.end_date <= newPeriod.start_date) {
      Alert.alert("Hata", "Bitis tarihi baslangic tarihinden sonra olmali.");
      return;
    }

    try {
      await createPeriod.mutateAsync(newPeriod);
      setShowCreateModal(false);
      setNewPeriod({ name: "", period_type: "monthly", start_date: "", end_date: "" });
      Alert.alert("Basarili", "Donem olusturuldu");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const handleCalculatePeriod = async (period: PaymentPeriod) => {
    if (!members?.length || !deductionTypes || !profile) return;

    try {
      await updateStatus.mutateAsync({ periodId: period.id, status: "calculating" });
      await clearPeriodCalculations.mutateAsync(period.id);

      const entries = (await milkService.getMilkEntries(profile.cooperative_id, {
        startDate: period.start_date,
        endDate: period.end_date,
      })) as MilkEntry[];

      const entriesByMember = new Map<string, MilkEntry[]>();
      for (const entry of entries) {
        const memberEntries = entriesByMember.get(entry.member_id) ?? [];
        memberEntries.push(entry);
        entriesByMember.set(entry.member_id, memberEntries);
      }

      for (const member of members) {
        const memberEntries = entriesByMember.get(member.id) ?? [];
        if (memberEntries.length === 0) continue;

        const summary = calculatePeriodSummary(memberEntries, deductionTypes);

        const savedSummary = await saveSummary.mutateAsync({
          cooperative_id: profile.cooperative_id,
          payment_period_id: period.id,
          member_id: member.id,
          total_entries: summary.total_entries,
          total_milk_kg: summary.total_milk_kg,
          gross_amount: summary.gross_amount,
          total_deductions: summary.total_deductions,
          net_amount: summary.net_amount,
          calculated_at: new Date().toISOString(),
        });

        if (summary.deductions.length > 0) {
          await saveDeductions.mutateAsync({
            summaryId: savedSummary.id,
            deductions: summary.deductions.map((d) => ({
              deduction_type_id: d.deduction_type_id,
              calculation_type: d.calculation_type,
              rate_or_amount: d.rate_or_amount,
              calculated_amount: d.calculated_amount,
            })),
          });
        }
      }

      await updateStatus.mutateAsync({ periodId: period.id, status: "closed" });
      Alert.alert("Basarili", "Donem hesaplamasi tamamlandi");
    } catch (error: any) {
      await updateStatus.mutateAsync({ periodId: period.id, status: "open" });
      Alert.alert("Hata", error.message);
    }
  };

  const handleStatusChange = (period: PaymentPeriod) => {
    if (period.status === "open") {
      Alert.alert(
        "Donemi Hesapla",
        "Bu doneme ait tum uyelerin odemeleri hesaplanacak. Devam etmek istiyor musunuz?",
        [
          { text: "Iptal", style: "cancel" },
          { text: "Hesapla", onPress: () => handleCalculatePeriod(period) },
        ]
      );
    } else if (period.status === "closed") {
      Alert.alert(
        "Donemi Yeniden Ac",
        "Kapali donemi yeniden acmak istiyor musunuz?",
        [
          { text: "Iptal", style: "cancel" },
          {
            text: "Ac",
            onPress: () =>
              updateStatus.mutateAsync({ periodId: period.id, status: "open" }),
          },
        ]
      );
    }
  };

  return (
    <ScreenWrapper padding={false}>
      <Header title="Donemsel Raporlar" />

      <View style={styles.createRow}>
        <Button
          title="Yeni Donem"
          onPress={() => setShowCreateModal(true)}
          variant="outline"
          icon="add-circle-outline"
        />
      </View>

      {!periods?.length ? (
        <EmptyState
          icon="bar-chart-outline"
          title="Donem Bulunamadi"
          description="Yeni odeme donemi olusturun."
          actionLabel="Donem Olustur"
          onAction={() => setShowCreateModal(true)}
        />
      ) : (
        <FlatList
          data={periods}
          keyExtractor={(item: PaymentPeriod) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }: { item: PaymentPeriod }) => (
            <Card style={styles.periodCard}>
              <Pressable onPress={() => setSelectedPeriodId(item.id)}>
                <View style={styles.periodHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.periodName}>{item.name}</Text>
                    <Text style={styles.periodDates}>
                      {formatPeriodName(item.start_date, item.end_date)}
                    </Text>
                  </View>
                  <Badge
                    label={PERIOD_STATUS_LABELS[item.status]}
                    variant={statusVariant[item.status]}
                  />
                </View>
              </Pressable>
              <View style={styles.periodActions}>
                {item.status === "open" && (
                  <Button
                    title="Hesapla ve Kapat"
                    onPress={() => handleStatusChange(item)}
                    variant="primary"
                    icon="calculator-outline"
                  />
                )}
                {item.status === "closed" && (
                  <Button
                    title="Yeniden Ac"
                    onPress={() => handleStatusChange(item)}
                    variant="ghost"
                    icon="refresh-outline"
                  />
                )}
                <Button
                  title="Detay"
                  onPress={() => setSelectedPeriodId(item.id)}
                  variant="outline"
                  icon="eye-outline"
                />
              </View>
            </Card>
          )}
        />
      )}

      <Modal
        visible={!!selectedPeriodId}
        onClose={() => setSelectedPeriodId(null)}
        title={selectedPeriod?.name ?? "Donem Detayi"}
      >
        {summariesLoading ? (
          <Loading message="Yukleniyor..." />
        ) : (
          <View>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{formatLt(totalKg)}</Text>
                <Text style={styles.summaryLabel}>Toplam Sut</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{formatCurrency(totalGross)}</Text>
                <Text style={styles.summaryLabel}>Brut</Text>
              </View>
            </View>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: colors.error }]}>
                  -{formatCurrency(totalDeductions)}
                </Text>
                <Text style={styles.summaryLabel}>Kesintiler</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: colors.primary[800] }]}>
                  {formatCurrency(totalNet)}
                </Text>
                <Text style={styles.summaryLabel}>Net Odenecek</Text>
              </View>
            </View>

            <Text style={styles.memberListTitle}>Uye Bazli</Text>
            {summaries?.map((s: any) => (
              <View key={s.id} style={styles.memberRow}>
                <Text style={styles.memberName} numberOfLines={1}>
                  {s.member?.profile?.full_name ?? "Uye"}
                </Text>
                <Text style={styles.memberKg}>{formatLt(Number(s.total_milk_kg ?? 0))}</Text>
                <Text style={styles.memberAmount}>
                  {formatCurrency(Number(s.net_amount ?? 0))}
                </Text>
              </View>
            ))}

            {summaries && summaries.length > 0 && (
              <Button
                title="CSV Olarak Indir"
                onPress={async () => {
                  try {
                    await exportService.exportPaymentSummariesToCSV(
                      summaries,
                      selectedPeriod?.name ?? "donem"
                    );
                  } catch (e: any) {
                    Alert.alert("Hata", e.message);
                  }
                }}
                variant="outline"
                icon="download-outline"
                fullWidth
                style={{ marginTop: spacing.lg }}
              />
            )}

            {(!summaries || summaries.length === 0) && (
              <Text style={styles.noData}>Bu donem icin hesaplama yapilmamis.</Text>
            )}
          </View>
        )}
      </Modal>

      <Modal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Yeni Odeme Donemi"
      >
        <Input
          label="Donem Adi"
          placeholder="Orn: Mart 2026 1. Donem"
          value={newPeriod.name}
          onChangeText={(t) => setNewPeriod((p) => ({ ...p, name: t }))}
        />

        <View style={styles.typeRow}>
          <Text style={styles.typeLabel}>Donem Tipi</Text>
          <View style={styles.typeButtons}>
            <Pressable
              style={[
                styles.typeBtn,
                newPeriod.period_type === "monthly" && styles.typeBtnActive,
              ]}
              onPress={() => setNewPeriod((p) => ({ ...p, period_type: "monthly" }))}
            >
              <Text
                style={[
                  styles.typeBtnText,
                  newPeriod.period_type === "monthly" && styles.typeBtnTextActive,
                ]}
              >
                Aylik
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.typeBtn,
                newPeriod.period_type === "biweekly" && styles.typeBtnActive,
              ]}
              onPress={() => setNewPeriod((p) => ({ ...p, period_type: "biweekly" }))}
            >
              <Text
                style={[
                  styles.typeBtnText,
                  newPeriod.period_type === "biweekly" && styles.typeBtnTextActive,
                ]}
              >
                15 Gunluk
              </Text>
            </Pressable>
          </View>
        </View>

        <DatePickerInput
          label="Baslangic Tarihi"
          value={newPeriod.start_date}
          onChange={(t) => setNewPeriod((p) => ({ ...p, start_date: t }))}
        />
        <DatePickerInput
          label="Bitis Tarihi"
          value={newPeriod.end_date}
          onChange={(t) => setNewPeriod((p) => ({ ...p, end_date: t }))}
        />

        <Button
          title="Olustur"
          onPress={handleCreatePeriod}
          loading={createPeriod.isPending}
          fullWidth
          icon="add-circle"
        />
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  createRow: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    alignItems: "flex-end",
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  periodCard: {
    marginBottom: spacing.md,
  },
  periodHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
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
  periodActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.md,
  },
  summaryGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: colors.neutral[50],
    padding: spacing.md,
    borderRadius: 8,
    alignItems: "center",
  },
  summaryValue: {
    ...typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  memberListTitle: {
    ...typography.label,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  memberName: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
  },
  memberKg: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.md,
  },
  memberAmount: {
    ...typography.bodySmall,
    fontWeight: "600",
    color: colors.primary[800],
  },
  noData: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
  typeRow: {
    marginBottom: spacing.lg,
  },
  typeLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  typeButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
  },
  typeBtnActive: {
    borderColor: colors.primary[700],
    backgroundColor: colors.primary[700],
  },
  typeBtnText: {
    ...typography.bodySmall,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  typeBtnTextActive: {
    color: colors.white,
  },
});
