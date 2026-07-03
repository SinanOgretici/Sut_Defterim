import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Badge } from "../../src/components/ui/Badge";
import { Modal } from "../../src/components/ui/Modal";
import { useAuth } from "../../src/hooks/useAuth";
import { useProfile } from "../../src/hooks/useProfile";
import { useUpdateMember } from "../../src/hooks/useMembers";
import { useAppStore } from "../../src/stores/appStore";
import { colors, typography, spacing } from "../../src/theme";
import { ROLE_LABELS } from "../../src/utils/constants";
import { formatPhoneNumber, maskIban } from "../../src/utils/formatting";
import * as authService from "../../src/services/auth.service";

export default function ProfileScreen() {
  const { profile, memberDetails } = useAuth();
  const cooperative = useAppStore((s) => s.cooperative);
  const { updateProfile, isUpdating } = useProfile();
  const updateMember = useUpdateMember();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [editName, setEditName] = useState(profile?.full_name ?? "");
  const [editPhone, setEditPhone] = useState(profile?.phone ?? "");
  const [editIban, setEditIban] = useState(memberDetails?.iban ?? "");

  const handleLogout = async () => {
    Alert.alert("Çıkış Yap", "Çıkış yapmak istediğinize emin misiniz?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Çıkış Yap",
        style: "destructive",
        onPress: async () => {
          try {
            setLoggingOut(true);
            await authService.signOut();
          } catch (error: any) {
            Alert.alert("Hata", error.message);
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile({ full_name: editName, phone: editPhone || undefined });
      if (memberDetails && editIban !== (memberDetails.iban ?? "")) {
        await updateMember.mutateAsync({ id: memberDetails.id, iban: editIban || undefined });
      }
      setShowEditModal(false);
      Alert.alert("Başarılı", "Profil güncellendi");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    }
  };

  const openEdit = () => {
    setEditName(profile?.full_name ?? "");
    setEditPhone(profile?.phone ?? "");
    setEditIban(memberDetails?.iban ?? "");
    setShowEditModal(true);
  };

  return (
    <ScreenWrapper scroll>
      <Header title="Profil" />

      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.full_name?.charAt(0)?.toUpperCase() ?? "?"}
          </Text>
        </View>
        <Text style={styles.name}>{profile?.full_name}</Text>
        <Badge
          label={ROLE_LABELS[profile?.role ?? "member"]}
          variant="success"
        />
      </View>

      <Card style={styles.infoCard}>
        <InfoRow icon="business-outline" label="Kooperatif" value={cooperative?.name ?? "-"} />
        <InfoRow icon="keypad-outline" label="Kooperatif Kodu" value={cooperative?.code ?? "-"} />
        {memberDetails?.member_no && (
          <InfoRow icon="id-card-outline" label="Üye No" value={memberDetails.member_no} />
        )}
        {profile?.phone && (
          <InfoRow icon="call-outline" label="Telefon" value={formatPhoneNumber(profile.phone)} />
        )}
        {memberDetails?.iban && (
          <InfoRow icon="card-outline" label="IBAN" value={maskIban(memberDetails.iban)} />
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title="Profili Düzenle"
          onPress={openEdit}
          variant="outline"
          fullWidth
          icon="create-outline"
        />
        <Button
          title="Çıkış Yap"
          onPress={handleLogout}
          variant="danger"
          fullWidth
          loading={loggingOut}
          icon="log-out-outline"
        />
      </View>

      <Modal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Profili Düzenle"
      >
        <Input
          label="Ad Soyad"
          value={editName}
          onChangeText={setEditName}
          placeholder="Adınız Soyadınız"
        />
        <Input
          label="Telefon"
          value={editPhone}
          onChangeText={setEditPhone}
          placeholder="05XX XXX XXXX"
          keyboardType="phone-pad"
        />
        <Input
          label="IBAN"
          value={editIban}
          onChangeText={setEditIban}
          placeholder="TR..."
          autoCapitalize="characters"
        />
        <Button
          title="Kaydet"
          onPress={handleSaveProfile}
          loading={isUpdating || updateMember.isPending}
          fullWidth
        />
      </Modal>
    </ScreenWrapper>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color={colors.textDisabled} style={styles.infoIcon} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarContainer: {
    alignItems: "center",
    paddingVertical: spacing["2xl"],
    gap: spacing.sm,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary[100],
    borderWidth: 3,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarText: {
    ...typography.h2,
    color: colors.primary[700],
  },
  name: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  infoCard: {
    marginBottom: spacing.xl,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  infoIcon: {
    marginRight: spacing.sm,
    width: 20,
  },
  infoLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  actions: {
    gap: spacing.md,
    paddingBottom: spacing["3xl"],
  },
});
