import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { DatePickerModal } from "./DatePickerModal";
import { colors, typography, spacing, borderRadius } from "../../theme";

interface DatePickerInputProps {
  label: string;
  value: string;
  onChange: (dateStr: string) => void;
  placeholder?: string;
  error?: string;
}

export function DatePickerInput({
  label,
  value,
  onChange,
  placeholder = "Tarih seçin",
  error,
}: DatePickerInputProps) {
  const [showPicker, setShowPicker] = useState(false);

  const displayValue = value
    ? format(new Date(value), "dd.MM.yyyy", { locale: tr })
    : "";

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={[styles.inputContainer, error ? styles.errorBorder : null]}
        onPress={() => setShowPicker(true)}
      >
        <Ionicons
          name="calendar-outline"
          size={18}
          color={value ? colors.primary[500] : colors.textDisabled}
          style={styles.icon}
        />
        <Text style={[styles.text, !value && styles.placeholder]}>
          {displayValue || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.textDisabled} />
      </Pressable>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <DatePickerModal
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onSelect={onChange}
        selectedDate={value || undefined}
        title={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: borderRadius.md,
    backgroundColor: "rgba(255, 255, 255, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(5, 150, 105, 0.08)",
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    minHeight: 52,
  },
  errorBorder: {
    borderColor: colors.error,
    backgroundColor: "rgba(239, 68, 68, 0.04)",
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  placeholder: {
    color: colors.textDisabled,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
});
