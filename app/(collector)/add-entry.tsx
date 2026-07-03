import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, FlatList, Pressable } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { format, subDays } from "date-fns";
import { tr } from "date-fns/locale";
import { DatePickerModal } from "../../src/components/ui/DatePickerModal";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { useMembers } from "../../src/hooks/useMembers";
import { useCreateMilkEntry } from "../../src/hooks/useMilkEntries";
import { useCurrentMilkPrice } from "../../src/hooks/useCooperative";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { milkEntrySchema, MilkEntryFormData } from "../../src/utils/validation";
import { MemberWithProfile } from "../../src/types/database.types";

export default function AddEntryScreen() {
  const [selectedMember, setSelectedMember] = useState<MemberWithProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saveStatus, setSaveStatus] = useState<"online" | "offline" | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { data: members } = useMembers();
  const { data: milkPrice } = useCurrentMilkPrice();
  const createEntry = useCreateMilkEntry();

  const today = new Date().toISOString().split("T")[0];
  const yesterday = subDays(new Date(), 1).toISOString().split("T")[0];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MilkEntryFormData>({
    resolver: zodResolver(milkEntrySchema),
    defaultValues: {
      member_id: "",
      entry_date: today,
      quantity_kg: undefined,
      entry_type: "morning",
      notes: "",
    },
  });

  const selectedDate = watch("entry_date");

  const filteredMembers = members?.filter(
    (m) =>
      m.member_no.includes(searchQuery) ||
      m.profile.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectMember = (member: MemberWithProfile) => {
    setSelectedMember(member);
    setValue("member_id", member.id);
    setSearchQuery("");
  };

  const onSubmit = async (data: MilkEntryFormData) => {
    if (!milkPrice) {
      Alert.alert("Hata", "Süt fiyatı tanımlanmamış");
      return;
    }

    try {
      const result = await createEntry.mutateAsync({
        member_id: data.member_id,
        entry_date: data.entry_date,
        quantity_kg: data.quantity_kg,
        unit_price: milkPrice.price_per_kg,
        entry_type: data.entry_type,
        notes: data.notes,
      });

      setSaveStatus(result.savedOffline ? "offline" : "online");
      setTimeout(() => setSaveStatus(null), 3000);
      setSelectedMember(null);
      reset();
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Kayıt eklenemedi");
    }
  };

  const getDateLabel = (dateStr: string) => {
    if (dateStr === today) return "Bugün";
    if (dateStr === yesterday) return "Dün";
    return format(new Date(dateStr), "dd MMM", { locale: tr });
  };

  return (
    <ScreenWrapper scroll>
      <Header title="Süt Kaydı Ekle" />

      {saveStatus && (
        <View
          style={[
            styles.successBanner,
            saveStatus === "offline" && styles.offlineBanner,
          ]}
        >
          <Ionicons
            name={saveStatus === "offline" ? "cloud-offline-outline" : "checkmark-circle"}
            size={20}
            color={colors.white}
          />
          <Text style={styles.successText}>Kayıt başarıyla eklendi!</Text>
          {saveStatus === "offline" ? (
            <Text style={styles.offlineHint}>
              İnternet yok. Kayıt cihaza alındı ve sonra senkronlanacak.
            </Text>
          ) : null}
        </View>
      )}

      {!selectedMember ? (
        <View>
          <Input
            label="Üye Ara"
            placeholder="İsim veya üye numarası..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <FlatList
            data={filteredMembers}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.memberItem,
                  pressed && styles.memberItemPressed,
                ]}
                onPress={() => selectMember(item)}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>
                    {item.profile.full_name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>
                    {item.profile.full_name}
                  </Text>
                  <Text style={styles.memberNo}>{item.member_no}</Text>
                </View>
                <Ionicons name="add-circle-outline" size={22} color={colors.primary[400]} />
              </Pressable>
            )}
          />
        </View>
      ) : (
        <View>
          <Card style={styles.selectedCard}>
            <View style={styles.selectedRow}>
              <View style={styles.selectedAvatar}>
                <Text style={styles.selectedAvatarText}>
                  {selectedMember.profile.full_name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedName}>
                  {selectedMember.profile.full_name}
                </Text>
                <Text style={styles.selectedNo}>
                  {selectedMember.member_no}
                </Text>
              </View>
              <Button
                title="Değiştir"
                onPress={() => {
                  setSelectedMember(null);
                  setValue("member_id", "");
                }}
                variant="ghost"
              />
            </View>
          </Card>

          {/* Date Selection */}
          <Controller
            control={control}
            name="entry_date"
            render={({ field: { onChange, value } }) => (
              <View style={styles.dateSection}>
                <Text style={styles.typeLabel}>Tarih</Text>
                <View style={styles.dateButtons}>
                  {[today, yesterday].map((d) => (
                    <Pressable
                      key={d}
                      style={[
                        styles.dateBtn,
                        value === d && styles.dateBtnActive,
                      ]}
                      onPress={() => onChange(d)}
                    >
                      <Text
                        style={[
                          styles.dateBtnText,
                          value === d && styles.dateBtnTextActive,
                        ]}
                      >
                        {getDateLabel(d)}
                      </Text>
                      <Text
                        style={[
                          styles.dateBtnSub,
                          value === d && styles.dateBtnTextActive,
                        ]}
                      >
                        {format(new Date(d), "dd.MM", { locale: tr })}
                      </Text>
                    </Pressable>
                  ))}
                  <Pressable
                    style={[
                      styles.dateBtn,
                      value !== today && value !== yesterday && styles.dateBtnActive,
                    ]}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={value !== today && value !== yesterday ? colors.white : colors.primary[500]}
                    />
                    <Text
                      style={[
                        styles.dateBtnText,
                        value !== today && value !== yesterday && styles.dateBtnTextActive,
                      ]}
                    >
                      {value !== today && value !== yesterday
                        ? format(new Date(value), "dd.MM", { locale: tr })
                        : "Başka"}
                    </Text>
                  </Pressable>
                </View>
                <DatePickerModal
                  visible={showDatePicker}
                  onClose={() => setShowDatePicker(false)}
                  onSelect={(d) => onChange(d)}
                  selectedDate={value}
                  title="Tarih Seçin"
                />
              </View>
            )}
          />

          <Controller
            control={control}
            name="entry_type"
            render={({ field: { onChange, value } }) => (
              <View style={styles.typeRow}>
                <Text style={styles.typeLabel}>Öğün</Text>
                <View style={styles.typeButtons}>
                  <Pressable
                    style={[
                      styles.typeButton,
                      value === "morning" && styles.typeButtonActive,
                    ]}
                    onPress={() => onChange("morning")}
                  >
                    <Ionicons
                      name="sunny"
                      size={18}
                      color={value === "morning" ? colors.white : colors.secondary[500]}
                    />
                    <Text
                      style={[
                        styles.typeButtonText,
                        value === "morning" && styles.typeButtonTextActive,
                      ]}
                    >
                      Sabah
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.typeButton,
                      value === "evening" && styles.typeButtonActive,
                    ]}
                    onPress={() => onChange("evening")}
                  >
                    <Ionicons
                      name="moon"
                      size={18}
                      color={value === "evening" ? colors.white : colors.primary[500]}
                    />
                    <Text
                      style={[
                        styles.typeButtonText,
                        value === "evening" && styles.typeButtonTextActive,
                      ]}
                    >
                      Akşam
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          />

          <Controller
            control={control}
            name="quantity_kg"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Miktar (lt)"
                placeholder="Örn: 45.5"
                value={value?.toString() ?? ""}
                onChangeText={(text) => {
                  const num = parseFloat(text.replace(",", "."));
                  onChange(isNaN(num) ? undefined : num);
                }}
                keyboardType="decimal-pad"
                error={errors.quantity_kg?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Not (opsiyonel)"
                placeholder="Ek bilgi..."
                value={value ?? ""}
                onChangeText={onChange}
                multiline
              />
            )}
          />

          <Button
            title="Kaydet"
            onPress={handleSubmit(onSubmit)}
            loading={createEntry.isPending}
            fullWidth
            icon="checkmark-circle"
          />
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.success,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  offlineBanner: {
    backgroundColor: colors.warning,
    shadowColor: colors.warning,
  },
  successText: {
    ...typography.body,
    color: colors.white,
    fontWeight: "700",
  },
  offlineHint: {
    ...typography.caption,
    color: colors.white,
    marginLeft: spacing.sm,
    flex: 1,
  },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    marginBottom: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  memberItemPressed: {
    opacity: 0.85,
    backgroundColor: colors.primary[50],
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  memberAvatarText: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  memberNo: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  selectedCard: {
    marginBottom: spacing.xl,
  },
  selectedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectedAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[100],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  selectedAvatarText: {
    ...typography.body,
    fontWeight: "800",
    color: colors.primary[700],
  },
  selectedInfo: {
    flex: 1,
  },
  selectedName: {
    ...typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  selectedNo: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  dateSection: {
    marginBottom: spacing.lg,
  },
  dateButtons: {
    flexDirection: "row",
    gap: spacing.md,
  },
  dateBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.glassLight,
  },
  dateBtnActive: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[600],
  },
  dateBtnText: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  dateBtnSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  dateBtnTextActive: {
    color: colors.white,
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
    gap: spacing.md,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: 14,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.glassLight,
  },
  typeButtonActive: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[600],
    shadowColor: colors.primary[700],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonText: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  typeButtonTextActive: {
    color: colors.white,
  },
});
