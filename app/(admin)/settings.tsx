import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, Pressable, ScrollView } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Badge } from "../../src/components/ui/Badge";
import { Modal } from "../../src/components/ui/Modal";
import { Loading } from "../../src/components/ui/Loading";
import {
  useCurrentMilkPrice,
  useMilkPrices,
  useCreateMilkPrice,
  useDeductionTypes,
  useCreateDeductionType,
  useUpdateDeductionType,
  useDeleteDeductionType,
} from "../../src/hooks/useCooperative";
import { DatePickerInput } from "../../src/components/ui/DatePickerInput";
import { useAppStore } from "../../src/stores/appStore";
import * as cooperativeService from "../../src/services/cooperative.service";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatCurrency, formatDateShort } from "../../src/utils/formatting";
import { CALCULATION_TYPE_LABELS } from "../../src/utils/constants";
import {
  pricingSchema,
  PricingFormData,
  deductionTypeSchema,
  DeductionTypeFormData,
} from "../../src/utils/validation";

export default function AdminSettingsScreen() {
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showDeductionModal, setShowDeductionModal] = useState(false);
  const [showCoopModal, setShowCoopModal] = useState(false);
  const [coopSaving, setCoopSaving] = useState(false);
  const [editingDeduction, setEditingDeduction] = useState<any>(null);
  const [editName, setEditName] = useState("");
  const [editCalcType, setEditCalcType] = useState<"percentage" | "fixed">("percentage");
  const [editValue, setEditValue] = useState("");

  const cooperative = useAppStore((s) => s.cooperative);
  const setCooperative = useAppStore((s) => s.setCooperative);
  const { data: currentPrice, isLoading: priceLoading } = useCurrentMilkPrice();
  const { data: priceHistory } = useMilkPrices();
  const { data: deductionTypes, isLoading: deductionsLoading } = useDeductionTypes();

  const createPrice = useCreateMilkPrice();
  const createDeduction = useCreateDeductionType();
  const updateDeduction = useUpdateDeductionType();
  const deleteDeduction = useDeleteDeductionType();

  const [coopName, setCoopName] = useState(cooperative?.name ?? "");
  const [coopCity, setCoopCity] = useState(cooperative?.city ?? "");
  const [coopDistrict, setCoopDistrict] = useState(cooperative?.district ?? "");
  const [coopPhone, setCoopPhone] = useState(cooperative?.phone ?? "");
  const [coopTaxNo, setCoopTaxNo] = useState(cooperative?.tax_no ?? "");

  const priceForm = useForm<PricingFormData>({
    resolver: zodResolver(pricingSchema),
    defaultValues: {
      price_per_kg: undefined,
      effective_from: new Date().toISOString().split("T")[0],
    },
  });

  const deductionForm = useForm<DeductionTypeFormData>({
    resolver: zodResolver(deductionTypeSchema),
    defaultValues: {
      name: "",
      calculation_type: "percentage",
      default_value: undefined,
    },
  });

  const handleCreatePrice = async (data: PricingFormData) => {
    try {
      await createPrice.mutateAsync(data);
      setShowPriceModal(false);
      priceForm.reset();
      Alert.alert("Başarılı", "Yeni fiyat tanımlandı");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const handleCreateDeduction = async (data: DeductionTypeFormData) => {
    try {
      await createDeduction.mutateAsync(data);
      setShowDeductionModal(false);
      deductionForm.reset();
      Alert.alert("Başarılı", "Yeni kesinti tanımlandı");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const toggleDeduction = async (id: string, isActive: boolean) => {
    try {
      await updateDeduction.mutateAsync({ id, is_active: !isActive });
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const openEditDeduction = (d: any) => {
    setEditName(d.name);
    setEditCalcType(d.calculation_type);
    setEditValue(String(d.default_value));
    setEditingDeduction(d);
  };

  const handleEditDeduction = async () => {
    if (!editingDeduction) return;
    const parsedValue = parseFloat(editValue.replace(",", "."));
    if (!editName.trim()) {
      Alert.alert("Hata", "Kesinti adı boş olamaz");
      return;
    }
    if (isNaN(parsedValue) || parsedValue <= 0) {
      Alert.alert("Hata", "Geçerli bir değer girin");
      return;
    }
    try {
      await updateDeduction.mutateAsync({
        id: editingDeduction.id,
        name: editName.trim(),
        calculation_type: editCalcType,
        default_value: parsedValue,
      });
      setEditingDeduction(null);
      Alert.alert("Başarılı", "Kesinti güncellendi");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const handleDeleteDeduction = (id: string, name: string) => {
    Alert.alert(
      "Kesintiyi Sil",
      `"${name}" kesintisini silmek istediğinize emin misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDeduction.mutateAsync(id);
              Alert.alert("Başarılı", "Kesinti silindi");
            } catch (error: any) {
              Alert.alert("Hata", error.message);
            }
          },
        },
      ]
    );
  };

  const handleSaveCooperative = async () => {
    if (!cooperative) return;
    try {
      setCoopSaving(true);
      const updated = await cooperativeService.updateCooperative(cooperative.id, {
        name: coopName,
        city: coopCity || null,
        district: coopDistrict || null,
        phone: coopPhone || null,
        tax_no: coopTaxNo || null,
      });
      setCooperative(updated);
      setShowCoopModal(false);
      Alert.alert("Başarılı", "Kooperatif bilgileri güncellendi");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    } finally {
      setCoopSaving(false);
    }
  };

  const openCoopEdit = () => {
    setCoopName(cooperative?.name ?? "");
    setCoopCity(cooperative?.city ?? "");
    setCoopDistrict(cooperative?.district ?? "");
    setCoopPhone(cooperative?.phone ?? "");
    setCoopTaxNo(cooperative?.tax_no ?? "");
    setShowCoopModal(true);
  };

  if (priceLoading || deductionsLoading) return <Loading />;

  return (
    <ScreenWrapper scroll>
      <Header title="Ayarlar" />

      {/* Kooperatif Bilgileri */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Kooperatif Bilgileri</Text>
          <Button title="Düzenle" onPress={openCoopEdit} variant="ghost" icon="create-outline" />
        </View>
        <Card>
          <CoopRow label="Ad" value={cooperative?.name ?? "-"} />
          <CoopRow label="Kod" value={cooperative?.code ?? "-"} />
          <CoopRow label="Şehir" value={cooperative?.city ?? "-"} />
          <CoopRow label="İlçe" value={cooperative?.district ?? "-"} />
          <CoopRow label="Telefon" value={cooperative?.phone ?? "-"} />
          <CoopRow label="Vergi No" value={cooperative?.tax_no ?? "-"} last />
        </Card>
      </View>

      {/* Süt Fiyatı */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Süt Fiyatı</Text>
          <Button title="Yeni Fiyat" onPress={() => setShowPriceModal(true)} variant="outline" icon="add" />
        </View>
        {currentPrice && (
          <Card style={styles.currentPriceCard}>
            <Text style={styles.priceLabel}>Güncel Fiyat</Text>
            <Text style={styles.priceValue}>₺{currentPrice.price_per_kg} / lt</Text>
            <Text style={styles.priceMeta}>{formatDateShort(currentPrice.effective_from)} tarihinden itibaren</Text>
          </Card>
        )}
        {priceHistory && priceHistory.length > 1 && (
          <View style={styles.historyList}>
            {priceHistory.slice(1, 5).map((p) => (
              <View key={p.id} style={styles.historyRow}>
                <Text style={styles.historyPrice}>₺{p.price_per_kg}/lt</Text>
                <Text style={styles.historyDate}>{formatDateShort(p.effective_from)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Kesinti Tanımları */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Kesinti Tanımları</Text>
          <Button title="Yeni Kesinti" onPress={() => setShowDeductionModal(true)} variant="outline" icon="add" />
        </View>
        {deductionTypes?.map((d, index) => (
          <Card key={d.id} style={styles.deductionCard}>
            <View style={styles.deductionRow}>
              <View style={styles.deductionInfo}>
                <Text style={styles.deductionName}>{index + 1}. {d.name}</Text>
                <Text style={styles.deductionMeta}>
                  Tip: {CALCULATION_TYPE_LABELS[d.calculation_type]} ·{" "}
                  {d.calculation_type === "percentage" ? `%${d.default_value}` : formatCurrency(d.default_value)}
                </Text>
              </View>
              <Pressable onPress={() => toggleDeduction(d.id, d.is_active)}>
                <Badge label={d.is_active ? "Aktif" : "Pasif"} variant={d.is_active ? "success" : "neutral"} />
              </Pressable>
            </View>
            <View style={styles.deductionActions}>
              <Pressable style={styles.deductionActionBtn} onPress={() => openEditDeduction(d)}>
                <Ionicons name="create-outline" size={16} color={colors.primary[600]} />
                <Text style={styles.deductionActionText}>Düzenle</Text>
              </Pressable>
              <Pressable style={styles.deductionActionBtn} onPress={() => handleDeleteDeduction(d.id, d.name)}>
                <Ionicons name="trash-outline" size={16} color={colors.error} />
                <Text style={[styles.deductionActionText, { color: colors.error }]}>Sil</Text>
              </Pressable>
            </View>
          </Card>
        ))}
      </View>

      {/* Fiyat Modal */}
      <Modal visible={showPriceModal} onClose={() => setShowPriceModal(false)} title="Yeni Fiyat Tanımla">
        <Controller control={priceForm.control} name="price_per_kg" render={({ field: { onChange, value } }) => (
          <Input label="Birim Fiyat (₺/lt)" placeholder="Örn: 14.00" value={value?.toString() ?? ""} onChangeText={(t) => { const n = parseFloat(t.replace(",", ".")); onChange(isNaN(n) ? undefined : n); }} keyboardType="decimal-pad" error={priceForm.formState.errors.price_per_kg?.message} />
        )} />
        <Controller control={priceForm.control} name="effective_from" render={({ field: { onChange, value } }) => (
          <DatePickerInput label="Başlangıç Tarihi" value={value} onChange={onChange} error={priceForm.formState.errors.effective_from?.message} />
        )} />
        <Button title="Kaydet" onPress={priceForm.handleSubmit(handleCreatePrice)} loading={createPrice.isPending} fullWidth />
      </Modal>

      {/* Kesinti Modal */}
      <Modal visible={showDeductionModal} onClose={() => setShowDeductionModal(false)} title="Yeni Kesinti Tanımla">
        <Controller control={deductionForm.control} name="name" render={({ field: { onChange, value } }) => (
          <Input label="Kesinti Adı" placeholder="Örn: Stopaj" value={value} onChangeText={onChange} error={deductionForm.formState.errors.name?.message} />
        )} />
        <Controller control={deductionForm.control} name="calculation_type" render={({ field: { onChange, value } }) => (
          <View style={styles.calcTypeRow}>
            <Pressable style={[styles.calcTypeBtn, value === "percentage" && styles.calcTypeBtnActive]} onPress={() => onChange("percentage")}>
              <Text style={[styles.calcTypeBtnText, value === "percentage" && styles.calcTypeBtnTextActive]}>Yüzde (%)</Text>
            </Pressable>
            <Pressable style={[styles.calcTypeBtn, value === "fixed" && styles.calcTypeBtnActive]} onPress={() => onChange("fixed")}>
              <Text style={[styles.calcTypeBtnText, value === "fixed" && styles.calcTypeBtnTextActive]}>Sabit Tutar (₺)</Text>
            </Pressable>
          </View>
        )} />
        <Controller control={deductionForm.control} name="default_value" render={({ field: { onChange, value } }) => (
          <Input label="Değer" placeholder="Örn: 2.00" value={value?.toString() ?? ""} onChangeText={(t) => { const n = parseFloat(t.replace(",", ".")); onChange(isNaN(n) ? undefined : n); }} keyboardType="decimal-pad" error={deductionForm.formState.errors.default_value?.message} />
        )} />
        <Button title="Ekle" onPress={deductionForm.handleSubmit(handleCreateDeduction)} loading={createDeduction.isPending} fullWidth />
      </Modal>

      {/* Kesinti Düzenle Modal */}
      <Modal visible={!!editingDeduction} onClose={() => setEditingDeduction(null)} title="Kesintiyi Düzenle">
        <Input label="Kesinti Adı" placeholder="Örn: Stopaj" value={editName} onChangeText={setEditName} />
        <View style={styles.calcTypeRow}>
          <Pressable style={[styles.calcTypeBtn, editCalcType === "percentage" && styles.calcTypeBtnActive]} onPress={() => setEditCalcType("percentage")}>
            <Text style={[styles.calcTypeBtnText, editCalcType === "percentage" && styles.calcTypeBtnTextActive]}>Yüzde (%)</Text>
          </Pressable>
          <Pressable style={[styles.calcTypeBtn, editCalcType === "fixed" && styles.calcTypeBtnActive]} onPress={() => setEditCalcType("fixed")}>
            <Text style={[styles.calcTypeBtnText, editCalcType === "fixed" && styles.calcTypeBtnTextActive]}>Sabit Tutar (₺)</Text>
          </Pressable>
        </View>
        <Input label="Değer" placeholder="Örn: 2.00" value={editValue} onChangeText={setEditValue} keyboardType="decimal-pad" />
        <Button title="Güncelle" onPress={handleEditDeduction} loading={updateDeduction.isPending} fullWidth />
      </Modal>

      {/* Kooperatif Modal */}
      <Modal visible={showCoopModal} onClose={() => setShowCoopModal(false)} title="Kooperatif Bilgileri">
        <Input label="Kooperatif Adı" value={coopName} onChangeText={setCoopName} placeholder="Kooperatif adı" />
        <Input label="Şehir" value={coopCity} onChangeText={setCoopCity} placeholder="Şehir" />
        <Input label="İlçe" value={coopDistrict} onChangeText={setCoopDistrict} placeholder="İlçe" />
        <Input label="Telefon" value={coopPhone} onChangeText={setCoopPhone} placeholder="05XX XXX XXXX" keyboardType="phone-pad" />
        <Input label="Vergi No" value={coopTaxNo} onChangeText={setCoopTaxNo} placeholder="Vergi numarası" />
        <Button title="Kaydet" onPress={handleSaveCooperative} loading={coopSaving} fullWidth />
      </Modal>
    </ScreenWrapper>
  );
}

function CoopRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[coopStyles.row, !last && coopStyles.rowBorder]}>
      <Text style={coopStyles.label}>{label}</Text>
      <Text style={coopStyles.value}>{value}</Text>
    </View>
  );
}

const coopStyles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.sm },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  label: { ...typography.bodySmall, color: colors.textSecondary },
  value: { ...typography.bodySmall, fontWeight: "600", color: colors.textPrimary },
});

const styles = StyleSheet.create({
  section: { marginBottom: spacing["2xl"] },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg },
  sectionTitle: { ...typography.h4, color: colors.textPrimary },
  currentPriceCard: { marginBottom: spacing.md },
  priceLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
  priceValue: { ...typography.h3, color: colors.primary[900] },
  priceMeta: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  historyList: { gap: spacing.xs },
  historyRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider },
  historyPrice: { ...typography.bodySmall, color: colors.textPrimary },
  historyDate: { ...typography.caption, color: colors.textSecondary },
  deductionCard: { marginBottom: spacing.sm },
  deductionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  deductionInfo: { flex: 1 },
  deductionName: { ...typography.body, fontWeight: "600", color: colors.textPrimary },
  deductionMeta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  deductionActions: { flexDirection: "row", gap: spacing.lg, marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.divider },
  deductionActionBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  deductionActionText: { ...typography.caption, fontWeight: "600", color: colors.primary[600] },
  calcTypeRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  calcTypeBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1.5, borderColor: colors.border, alignItems: "center" },
  calcTypeBtnActive: { borderColor: colors.primary[700], backgroundColor: colors.primary[700] },
  calcTypeBtnText: { ...typography.bodySmall, fontWeight: "600", color: colors.textPrimary },
  calcTypeBtnTextActive: { color: colors.white },
});
