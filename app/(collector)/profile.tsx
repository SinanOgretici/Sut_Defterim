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
import { useAppStore } from "../../src/stores/appStore";
import { colors, typography, spacing } from "../../src/theme";
import { ROLE_LABELS } from "../../src/utils/constants";
import { formatPhoneNumber } from "../../src/utils/formatting";
import * as authService from "../../src/services/auth.service";
import * as collectorService from "../../src/services/collector.service";

export default function CollectorProfileScreen() {
  const { profile, collectorDetails } = useAuth();
  const cooperative = useAppStore((s) => s.cooperative);
  const { updateProfile, isUpdating } = useProfile();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editName, setEditName] = useState(profile?.full_name ?? "");
  const [editPhone, setEditPhone] = useState(profile?.phone ?? "");
  const [editPlate, setEditPlate] = useState(collectorDetails?.vehicle_plate ?? "");
  const [editRoute, setEditRoute] = useState(collectorDetails?.route_name ?? "");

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
      setSaving(true);
      await updateProfile({ full_name: editName, phone: editPhone || undefined });
      if (collectorDetails) {
        await collectorService.updateCollector(collectorDetails.id, {
          vehicle_plate: editPlate || undefined,
          route_name: editRoute || undefined,
        });
      }
      setShowEditModal(false);
      Alert.alert("Başarılı", "Profil güncellendi");
    } catch (error: any) {
      Alert.alert("Hata", error.message);
    } finally {
      setSaving(false);
    }
  };

  const openEdit = () => {
    setEditName(profile?.full_name ?? "");
    setEditPhone(profile?.phone ?? "");
    setEditPlate(collectorDetails?.vehicle_plate ?? "");
    setEditRoute(collectorDetails?.route_name ?? "");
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
          label={ROLE_LABELS[profile?.role ?? "collector"]}
          variant="info"
        />
      </View>

      <Card style={styles.infoCard}>
        <InfoRow icon="business-outline" label="Kooperatif" value={cooperative?.name ?? "-"} />
        <InfoRow icon="keypad-outline" label="Kooperatif Kodu" value={cooperative?.code ?? "-"} />
        {profile?.phone && (
          <InfoRow icon="call-outline" label="Telefon" value={formatPhoneNumber(profile.phone)} />
        )}
        {collectorDetails?.vehicle_plate && (
          <InfoRow icon="car-outline" label="Araç Plakası" value={collectorDetails.vehicle_plate} />
        )}
        {collectorDetails?.route_name && (
          <InfoRow icon="navigate-outline" label="Güzergah" value={collectorDetails.route_name} />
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
        <Input label="Ad Soyad" value={editName} onChangeText={setEditName} placeholder="Adınız Soyadınız" />
        <Input label="Telefon" value={editPhone} onChangeText={setEditPhone} placeholder="05XX XXX XXXX" keyboardType="phone-pad" />
        <Input label="Araç Plakası" value={editPlate} onChangeText={setEditPlate} placeholder="34 ABC 123" autoCapitalize="characters" />
        <Input label="Güzergah" value={editRoute} onChangeText={setEditRoute} placeholder="Köy/mahalle güzergahı" />
        <Button title="Kaydet" onPress={handleSaveProfile} loading={isUpdating || saving} fullWidth />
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
