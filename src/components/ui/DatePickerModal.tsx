import React, { useState, useMemo } from "react";
import { View, Text, Pressable, StyleSheet, Modal as RNModal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay } from "date-fns";
import { tr } from "date-fns/locale";
import { colors, typography, spacing, borderRadius } from "../../theme";

interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (dateStr: string) => void;
  selectedDate?: string;
  title?: string;
}

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function DatePickerModal({
  visible,
  onClose,
  onSelect,
  selectedDate,
  title = "Tarih Seçin",
}: DatePickerModalProps) {
  const initial = selectedDate ? new Date(selectedDate) : new Date();
  const [viewDate, setViewDate] = useState(initial);

  const monthLabel = format(viewDate, "MMMM yyyy", { locale: tr });

  const days = useMemo(() => {
    const start = startOfMonth(viewDate);
    const end = endOfMonth(viewDate);
    const allDays = eachDayOfInterval({ start, end });

    let startDow = getDay(start);
    if (startDow === 0) startDow = 7;
    const blanks = startDow - 1;

    return { blanks, allDays };
  }, [viewDate]);

  const handleSelect = (day: Date) => {
    const str = format(day, "yyyy-MM-dd");
    onSelect(str);
    onClose();
  };

  const selectedParsed = selectedDate ? new Date(selectedDate) : null;

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.container} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>

          <View style={styles.navRow}>
            <Pressable onPress={() => setViewDate(subMonths(viewDate, 1))} style={styles.navBtn}>
              <Ionicons name="chevron-back" size={20} color={colors.primary[600]} />
            </Pressable>
            <Text style={styles.monthLabel}>{monthLabel}</Text>
            <Pressable onPress={() => setViewDate(addMonths(viewDate, 1))} style={styles.navBtn}>
              <Ionicons name="chevron-forward" size={20} color={colors.primary[600]} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.weekDay}>{w}</Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {Array.from({ length: days.blanks }).map((_, i) => (
              <View key={`b-${i}`} style={styles.dayCell} />
            ))}
            {days.allDays.map((day) => {
              const isSelected = selectedParsed && isSameDay(day, selectedParsed);
              const isToday = isSameDay(day, new Date());
              return (
                <Pressable
                  key={day.toISOString()}
                  style={[
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                  ]}
                  onPress={() => handleSelect(day)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.dayTextSelected,
                      isToday && !isSelected && styles.dayTextToday,
                    ]}
                  >
                    {format(day, "d")}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedDate && (
            <Text style={styles.selectedLabel}>
              Seçili: {format(new Date(selectedDate), "dd.MM.yyyy")}
            </Text>
          )}

          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Kapat</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const CELL_SIZE = 40;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: "100%",
    maxWidth: 360,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  title: {
    ...typography.h4,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: {
    ...typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
    textTransform: "capitalize",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  weekDay: {
    width: CELL_SIZE,
    textAlign: "center",
    ...typography.caption,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: CELL_SIZE / 2,
    marginVertical: 1,
  },
  dayCellSelected: {
    backgroundColor: colors.primary[600],
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: colors.primary[400],
  },
  dayText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  dayTextSelected: {
    color: colors.white,
    fontWeight: "700",
  },
  dayTextToday: {
    color: colors.primary[600],
    fontWeight: "700",
  },
  selectedLabel: {
    ...typography.bodySmall,
    color: colors.primary[700],
    textAlign: "center",
    marginTop: spacing.md,
    fontWeight: "600",
  },
  closeBtn: {
    marginTop: spacing.lg,
    alignItems: "center",
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary[50],
  },
  closeBtnText: {
    ...typography.body,
    fontWeight: "600",
    color: colors.primary[700],
  },
});
