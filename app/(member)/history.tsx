import React, { useState, useMemo } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { DatePickerModal } from "../../src/components/ui/DatePickerModal";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { DailyEntryCard } from "../../src/components/cards/DailyEntryCard";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { useMemberMilkEntries } from "../../src/hooks/useMilkEntries";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatLt, formatCurrency } from "../../src/utils/formatting";
import { MilkEntry } from "../../src/types/database.types";
import { useAuth } from "../../src/hooks/useAuth";
import { Button } from "../../src/components/ui/Button";
import * as exportService from "../../src/services/export.service";

interface DayGroup {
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

function groupByDay(entries: MilkEntry[]): DayGroup[] {
  const map = new Map<string, DayGroup>();

  for (const entry of entries) {
    const existing = map.get(entry.entry_date) ?? {
      date: entry.entry_date,
      totalKg: 0,
      totalAmount: 0,
    };

    if (entry.entry_type === "morning") {
      existing.morningKg = entry.quantity_kg;
      existing.morningAmount = entry.total_amount;
      existing.morningNote = entry.notes ?? undefined;
    } else {
      existing.eveningKg = entry.quantity_kg;
      existing.eveningAmount = entry.total_amount;
      existing.eveningNote = entry.notes ?? undefined;
    }

    existing.totalKg = (existing.morningKg ?? 0) + (existing.eveningKg ?? 0);
    existing.totalAmount =
      (existing.morningAmount ?? 0) + (existing.eveningAmount ?? 0);

    map.set(entry.entry_date, existing);
  }

  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export default function HistoryScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

  const { data: entries, isLoading } = useMemberMilkEntries({
    startDate,
    endDate,
  });

  const dayGroups = useMemo(() => groupByDay(entries ?? []), [entries]);

  const monthTotal = useMemo(() => {
    const totalKg = dayGroups.reduce((sum, d) => sum + d.totalKg, 0);
    const totalAmount = dayGroups.reduce((sum, d) => sum + d.totalAmount, 0);
    return { totalKg, totalAmount };
  }, [dayGroups]);

  const { profile } = useAuth();

  const monthLabel = format(new Date(year, month - 1), "MMMM yyyy", {
    locale: tr,
  });

  const goToPreviousMonth = () => {
    if (month === 1) {
      setYear(year - 1);
      setMonth(12);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNextMonth = () => {
    const isCurrentMonth =
      year === now.getFullYear() && month === now.getMonth() + 1;
    if (isCurrentMonth) return;

    if (month === 12) {
      setYear(year + 1);
      setMonth(1);
    } else {
      setMonth(month + 1);
    }
  };

  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth() + 1;

  if (isLoading) return <Loading />;

  return (
    <ScreenWrapper padding={false}>
      <Header title="Süt Geçmişim" />

      <View style={styles.monthNav}>
        <Pressable onPress={goToPreviousMonth} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.primary[600]} />
        </Pressable>
        <Pressable onPress={() => setShowMonthPicker(true)} style={styles.monthLabelBtn}>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <Ionicons name="calendar-outline" size={16} color={colors.primary[500]} style={{ marginLeft: 6 }} />
        </Pressable>
        <Pressable
          onPress={goToNextMonth}
          style={[styles.navBtn, isCurrentMonth && styles.navBtnDisabled]}
          disabled={isCurrentMonth}
        >
          <Ionicons
            name="chevron-forward"
            size={22}
            color={isCurrentMonth ? colors.textDisabled : colors.primary[600]}
          />
        </Pressable>
      </View>

      <DatePickerModal
        visible={showMonthPicker}
        onClose={() => setShowMonthPicker(false)}
        onSelect={(dateStr) => {
          const d = new Date(dateStr);
          setYear(d.getFullYear());
          setMonth(d.getMonth() + 1);
        }}
        selectedDate={`${year}-${String(month).padStart(2, "0")}-15`}
        title="Ay Seçin"
      />

      {dayGroups.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Kayıt Bulunamadı"
          description="Bu ay için süt kaydı bulunmuyor."
        />
      ) : (
        <FlatList
          data={dayGroups}
          keyExtractor={(item) => item.date}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <DailyEntryCard
              date={item.date}
              morningKg={item.morningKg}
              eveningKg={item.eveningKg}
              morningAmount={item.morningAmount}
              eveningAmount={item.eveningAmount}
              morningNote={item.morningNote}
              eveningNote={item.eveningNote}
              totalKg={item.totalKg}
              totalAmount={item.totalAmount}
            />
          )}
          ListFooterComponent={
            <View>
              <View style={styles.footer}>
                <View style={styles.footerIcon}>
                  <Ionicons
                    name="stats-chart-outline"
                    size={16}
                    color={colors.primary[600]}
                  />
                </View>
                <Text style={styles.footerLabel}>Ay Toplamı</Text>
                <Text style={styles.footerKg}>
                  {formatLt(monthTotal.totalKg)}
                </Text>
                <Text style={styles.footerAmount}>
                  {formatCurrency(monthTotal.totalAmount)}
                </Text>
              </View>
              <Button
                title="CSV Olarak İndir"
                onPress={async () => {
                  if (entries) {
                    await exportService.exportMemberHistoryToCSV(
                      entries as MilkEntry[],
                      profile?.full_name ?? "uye"
                    );
                  }
                }}
                variant="ghost"
                icon="download-outline"
                fullWidth
                style={{ marginTop: spacing.md }}
              />
            </View>
          }
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary[50],
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  monthLabelBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.md,
  },
  monthLabel: {
    ...typography.h4,
    color: colors.textPrimary,
    textTransform: "capitalize",
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["3xl"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary[100],
  },
  footerIcon: {
    marginRight: spacing.sm,
  },
  footerLabel: {
    ...typography.body,
    fontWeight: "700",
    color: colors.primary[800],
    flex: 1,
  },
  footerKg: {
    ...typography.body,
    fontWeight: "800",
    color: colors.primary[700],
    marginRight: spacing.md,
  },
  footerAmount: {
    ...typography.body,
    fontWeight: "800",
    color: colors.primary[700],
  },
});
