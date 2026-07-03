import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Badge } from "../../src/components/ui/Badge";
import { Loading } from "../../src/components/ui/Loading";
import { Modal } from "../../src/components/ui/Modal";
import { DailyEntryCard } from "../../src/components/cards/DailyEntryCard";
import { useMember, useUpdateMember } from "../../src/hooks/useMembers";
import { useCooperativeMilkEntries } from "../../src/hooks/useMilkEntries";
import { useChangeUserRole } from "../../src/hooks/useCooperative";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import {
  formatLt,
  formatCurrency,
  formatDateShort,
  formatPhoneNumber,
  maskIban,
} from "../../src/utils/formatting";
import { ROLE_LABELS } from "../../src/utils/constants";
import { UserRole, MilkEntry } from "../../src/types/database.types";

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

export default function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: member, isLoading } = useMember(id);
  const updateMember = useUpdateMember();
  const changeRole = useChangeUserRole();

  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const today = now.toISOString().split("T")[0];

  const { data: milkEntries, isLoading: entriesLoading } =
    useCooperativeMilkEntries({ memberId: member?.id, startDate: monthStart, endDate: today });

  const [showEditModal, setShowEditModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editIban, setEditIban] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("member");

  const dayGroups = useMemo(
    () => groupByDay((milkEntries as MilkEntry[]) ?? []),
    [milkEntries]
  );

  const stats = useMemo(() => {
    const totalKg = dayGroups.reduce((s, d) => s + d.totalKg, 0);
    const totalAmount = dayGroups.reduce((s, d) => s + d.totalAmount, 0);
    const activeDays = dayGroups.length;
    return { totalKg, totalAmount, activeDays };
  }, [dayGroups]);

  if (isLoading || !member) return <Loading />;

  const openEditModal = () => {
    setEditIban(member.iban ?? "");
    setEditAddress(member.address ?? "");
    setEditNotes(member.notes ?? "");
    setShowEditModal(true);
  };

  const openRoleModal = () => {
    setSelectedRole(member.profile.role);
    setShowRoleModal(true);
  };

  const handleSaveInfo = async () => {
    try {
      await updateMember.mutateAsync({
        id: member.id,
        iban: editIban || undefined,
        address: editAddress || undefined,
        notes: editNotes || undefined,
      });
      Alert.alert("Başarılı", "Bilgiler güncellendi");
      setShowEditModal(false);
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Güncellenemedi");
    }
  };

  const handleRoleChange = async () => {
    if (selectedRole === member.profile.role) {
      setShowRoleModal(false);
      return;
    }
    try {
      await changeRole.mutateAsync({
        targetUserId: member.profile.id,
        newRole: selectedRole,
      });
      Alert.alert("Başarılı", "Rol güncellendi");
      setShowRoleModal(false);
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Rol güncellenemedi");
    }
  };

  const roleVariant =
    member.profile.role === "admin"
      ? "warning"
      : member.profile.role === "collector"
      ? "info"
      : "success";

  const roles: UserRole[] = ["member", "collector", "admin"];

  return (
    <ScreenWrapper scroll>
      <Header
        title="Üye Detayı"
        showBack
        onBack={() => router.back()}
      />

      <Card style={styles.profileCard}>
        <View style={styles.avatarRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {member.profile.full_name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{member.profile.full_name}</Text>
            <Text style={styles.profileMeta}>
              Üye No: {member.member_no}
            </Text>
            {member.profile.phone && (
              <Text style={styles.profileMeta}>
                {formatPhoneNumber(member.profile.phone)}
              </Text>
            )}
          </View>
          <Badge label={ROLE_LABELS[member.profile.role]} variant={roleVariant} />
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Ionicons name="card-outline" size={16} color={colors.primary[400]} />
            <Text style={styles.infoLabel}>IBAN</Text>
            <Text style={styles.infoValue}>
              {member.iban ? maskIban(member.iban) : "Belirtilmemiş"}
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={16} color={colors.primary[400]} />
            <Text style={styles.infoLabel}>Adres</Text>
            <Text style={styles.infoValue} numberOfLines={2}>
              {member.address || "Belirtilmemiş"}
            </Text>
          </View>
          {member.notes ? (
            <View style={styles.infoItem}>
              <Ionicons name="document-text-outline" size={16} color={colors.primary[400]} />
              <Text style={styles.infoLabel}>Not</Text>
              <Text style={styles.infoValue}>{member.notes}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.actionRow}>
          <Button
            title="Bilgileri Düzenle"
            onPress={openEditModal}
            variant="outline"
            icon="create-outline"
            style={styles.actionBtn}
          />
          <Button
            title="Rol Değiştir"
            onPress={openRoleModal}
            variant="outline"
            icon="shield-outline"
            style={styles.actionBtn}
          />
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Bu Ay İstatistikleri</Text>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.primary[50] }]}>
            <Ionicons name="water-outline" size={18} color={colors.primary[600]} />
          </View>
          <Text style={styles.statValue}>{formatLt(stats.totalKg)}</Text>
          <Text style={styles.statLabel}>Toplam Süt</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.secondary[50] }]}>
            <Ionicons name="cash-outline" size={18} color={colors.secondary[600]} />
          </View>
          <Text style={styles.statValue}>{formatCurrency(stats.totalAmount)}</Text>
          <Text style={styles.statLabel}>Brüt Tutar</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.primary[50] }]}>
            <Ionicons name="calendar-outline" size={18} color={colors.primary[600]} />
          </View>
          <Text style={styles.statValue}>{stats.activeDays}</Text>
          <Text style={styles.statLabel}>Aktif Gün</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Son Kayıtlar</Text>
      {entriesLoading ? (
        <Loading message="Kayıtlar yükleniyor..." />
      ) : dayGroups.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>Bu ay henüz kayıt yok.</Text>
        </Card>
      ) : (
        dayGroups.slice(0, 10).map((day) => (
          <DailyEntryCard
            key={day.date}
            date={day.date}
            morningKg={day.morningKg}
            eveningKg={day.eveningKg}
            morningAmount={day.morningAmount}
            eveningAmount={day.eveningAmount}
            morningNote={day.morningNote}
            eveningNote={day.eveningNote}
            totalKg={day.totalKg}
            totalAmount={day.totalAmount}
          />
        ))
      )}

      <Modal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Üye Bilgilerini Düzenle"
      >
        <Input
          label="IBAN"
          value={editIban}
          onChangeText={setEditIban}
          placeholder="TR..."
        />
        <Input
          label="Adres"
          value={editAddress}
          onChangeText={setEditAddress}
          placeholder="Adres bilgisi"
          multiline
        />
        <Input
          label="Not"
          value={editNotes}
          onChangeText={setEditNotes}
          placeholder="Üye hakkında not..."
          multiline
        />
        <Button
          title="Kaydet"
          onPress={handleSaveInfo}
          loading={updateMember.isPending}
          fullWidth
          icon="checkmark-circle"
        />
      </Modal>

      <Modal
        visible={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title="Yetki Yönetimi"
      >
        <View style={styles.roleOptions}>
          {roles.map((role) => (
            <Button
              key={role}
              title={ROLE_LABELS[role]}
              onPress={() => setSelectedRole(role)}
              variant={selectedRole === role ? "primary" : "outline"}
              style={styles.roleBtn}
            />
          ))}
        </View>
        <Button
          title="Rolü Güncelle"
          onPress={handleRoleChange}
          loading={changeRole.isPending}
          fullWidth
          style={styles.roleSubmitBtn}
        />
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    marginBottom: spacing.xl,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary[100],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.h3,
    fontWeight: "700",
    color: colors.primary[700],
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  profileMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  infoGrid: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  infoLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    minWidth: 40,
  },
  infoValue: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    letterSpacing: 0.2,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  statItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  statValue: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
    textAlign: "center",
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: "center",
    paddingVertical: spacing.lg,
  },
  roleOptions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  roleBtn: {
    flex: 1,
  },
  roleSubmitBtn: {
    marginTop: spacing.sm,
  },
});
