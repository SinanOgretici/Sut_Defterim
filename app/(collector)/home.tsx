import React, { useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Card } from "../../src/components/ui/Card";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { Modal } from "../../src/components/ui/Modal";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import {
  useTodayEntries,
  useUpdateMilkEntry,
  useDeleteMilkEntry,
} from "../../src/hooks/useMilkEntries";
import {
  useLastOfflineSync,
  usePendingEntriesCount,
  useSyncPendingEntries,
} from "../../src/hooks/useOfflineSync";
import { useMembers } from "../../src/hooks/useMembers";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatDateShort, formatLt, formatTimeAgo } from "../../src/utils/formatting";
import { ENTRY_TYPE_LABELS } from "../../src/utils/constants";

export default function CollectorHomeScreen() {
  const today = new Date().toISOString().split("T")[0];
  const { data: entries, isLoading } = useTodayEntries(today);
  const { data: allMembers } = useMembers();
  const { data: pendingCount = 0 } = usePendingEntriesCount();
  const { data: lastSyncAt } = useLastOfflineSync();
  const syncPendingEntries = useSyncPendingEntries();
  const updateEntry = useUpdateMilkEntry();
  const deleteEntry = useDeleteMilkEntry();

  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [editQty, setEditQty] = useState("");
  const [editNote, setEditNote] = useState("");

  if (isLoading) return <Loading />;

  const totalLt = entries?.reduce((sum, e) => sum + e.quantity_kg, 0) ?? 0;
  const todayMemberCount = new Set(entries?.map((e) => e.member_id)).size;
  const totalMemberCount = allMembers?.length ?? 0;

  const openEditModal = (entry: any) => {
    setSelectedEntry(entry);
    setEditQty(entry.quantity_kg.toString());
    setEditNote(entry.notes ?? "");
  };

  const handleUpdate = async () => {
    if (!selectedEntry) return;
    const qty = parseFloat(editQty.replace(",", "."));
    if (isNaN(qty) || qty <= 0) {
      Alert.alert("Hata", "Geçerli bir miktar girin");
      return;
    }

    try {
      await updateEntry.mutateAsync({
        id: selectedEntry.id,
        quantity_kg: qty,
        notes: editNote || undefined,
      });
      Alert.alert("Başarılı", "Kayıt güncellendi");
      setSelectedEntry(null);
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Güncellenemedi");
    }
  };

  const handleDelete = () => {
    if (!selectedEntry) return;
    const member = selectedEntry.member;
    const name = member?.profile?.full_name ?? "Üye";

    Alert.alert(
      "Kaydı Sil",
      `${name} - ${ENTRY_TYPE_LABELS[selectedEntry.entry_type]} kaydını silmek istediğinize emin misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteEntry.mutateAsync(selectedEntry.id);
              Alert.alert("Başarılı", "Kayıt silindi");
              setSelectedEntry(null);
            } catch (error: any) {
              Alert.alert("Hata", error.message || "Silinemedi");
            }
          },
        },
      ]
    );
  };

  const handleSyncPendingEntries = async () => {
    try {
      const result = await syncPendingEntries.mutateAsync();

      if (result.synced === 0 && result.failed === 0) {
        Alert.alert("Bilgi", "Bekleyen offline kayıt bulunmuyor.");
        return;
      }

      if (result.failed > 0) {
        Alert.alert(
          "Senkron Tamamlanamadı",
          `${result.synced} kayıt gönderildi, ${result.failed} kayıt beklemede kaldı.`
        );
        return;
      }

      Alert.alert("Başarılı", `${result.synced} kayıt sunucuya gönderildi.`);
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Senkron yapılamadı");
    }
  };

  const syncDescription =
    pendingCount > 0
      ? `${pendingCount} kayıt cihazda bekliyor. İnternet geldiğinde gönderebilirsiniz.`
      : lastSyncAt
      ? `Son başarılı senkron: ${formatDateShort(lastSyncAt)} · ${formatTimeAgo(lastSyncAt)}`
      : "Henüz offline kayıt birikmedi.";

  return (
    <ScreenWrapper padding={false}>
      <Header title="Bugünkü Toplama" />

      <Card style={styles.syncCard}>
        <View style={styles.syncHeader}>
          <View style={styles.syncIconWrap}>
            <Ionicons name="sync-outline" size={18} color={colors.primary[700]} />
          </View>
          <View style={styles.syncInfo}>
            <Text style={styles.syncTitle}>Offline Senkron</Text>
            <Text style={styles.syncDescription}>{syncDescription}</Text>
          </View>
        </View>
        <Button
          title={pendingCount > 0 ? "Şimdi Senkron Et" : "Durumu Yenile"}
          onPress={handleSyncPendingEntries}
          loading={syncPendingEntries.isPending}
          variant={pendingCount > 0 ? "primary" : "outline"}
          icon={pendingCount > 0 ? "cloud-upload-outline" : "refresh-outline"}
          fullWidth
          style={styles.syncButton}
        />
      </Card>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.primary[50] }]}>
            <Ionicons name="people-outline" size={18} color={colors.primary[600]} />
          </View>
          <Text style={styles.statValue}>
            {todayMemberCount}/{totalMemberCount}
          </Text>
          <Text style={styles.statLabel}>Üye</Text>
        </View>

        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.secondary[50] }]}>
            <Ionicons name="water-outline" size={18} color={colors.secondary[600]} />
          </View>
          <Text style={styles.statValue}>{formatLt(totalLt)}</Text>
          <Text style={styles.statLabel}>Toplanan</Text>
        </View>

        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.primary[50] }]}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary[600]} />
          </View>
          <Text style={styles.statValue}>{entries?.length ?? 0}</Text>
          <Text style={styles.statLabel}>Kayıt</Text>
        </View>
      </View>

      {!entries?.length ? (
        <EmptyState
          icon="water-outline"
          title="Henüz Kayıt Yok"
          description="Bugün henüz süt kaydı girilmemiş."
        />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const member = (item as any).member;
            return (
              <Pressable
                style={({ pressed }) => [
                  styles.entryRow,
                  pressed && styles.entryPressed,
                ]}
                onPress={() => openEditModal(item)}
              >
                <View style={styles.entryAvatar}>
                  <Text style={styles.entryAvatarText}>
                    {(member?.profile?.full_name ?? "?").charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.entryLeft}>
                  <Text style={styles.entryName}>
                    {member?.profile?.full_name ?? "Üye"}
                  </Text>
                  <View style={styles.entryMetaRow}>
                    <Text style={styles.entryMeta}>
                      {member?.member_no ?? ""} ·{" "}
                      {ENTRY_TYPE_LABELS[item.entry_type]}
                    </Text>
                    {item.notes ? (
                      <Ionicons
                        name="chatbubble-outline"
                        size={11}
                        color={colors.primary[400]}
                        style={{ marginLeft: 4 }}
                      />
                    ) : null}
                  </View>
                </View>
                <View style={styles.entryRight}>
                  <Text style={styles.entryKg}>{formatLt(item.quantity_kg)}</Text>
                  <Ionicons
                    name="create-outline"
                    size={16}
                    color={colors.textDisabled}
                  />
                </View>
              </Pressable>
            );
          }}
        />
      )}

      <Modal
        visible={!!selectedEntry}
        onClose={() => setSelectedEntry(null)}
        title="Kaydı Düzenle"
      >
        {selectedEntry && (
          <View>
            <Text style={styles.modalName}>
              {(selectedEntry as any).member?.profile?.full_name ?? "Üye"}
            </Text>
            <Text style={styles.modalMeta}>
              {ENTRY_TYPE_LABELS[selectedEntry.entry_type]} ·{" "}
              {(selectedEntry as any).member?.member_no ?? ""}
            </Text>

            <Input
              label="Miktar (lt)"
              value={editQty}
              onChangeText={setEditQty}
              keyboardType="decimal-pad"
              placeholder="Örn: 45.5"
            />

            <Input
              label="Not (opsiyonel)"
              value={editNote}
              onChangeText={setEditNote}
              placeholder="Ek bilgi..."
              multiline
            />

            <Button
              title="Güncelle"
              onPress={handleUpdate}
              loading={updateEntry.isPending}
              fullWidth
              icon="checkmark-circle"
            />

            <Button
              title="Kaydı Sil"
              onPress={handleDelete}
              loading={deleteEntry.isPending}
              fullWidth
              variant="danger"
              icon="trash-outline"
              style={styles.deleteBtn}
            />
          </View>
        )}
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  syncCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    borderColor: colors.primary[100],
    backgroundColor: colors.primary[50],
  },
  syncHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  syncIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    marginRight: spacing.md,
  },
  syncInfo: {
    flex: 1,
  },
  syncTitle: {
    ...typography.body,
    fontWeight: "700",
    color: colors.primary[800],
  },
  syncDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  syncButton: {
    marginTop: spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.lg,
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
    ...typography.h4,
    color: colors.primary[700],
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["3xl"],
  },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  entryPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  entryAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  entryAvatarText: {
    ...typography.bodySmall,
    fontWeight: "800",
    color: colors.primary[700],
  },
  entryLeft: {
    flex: 1,
  },
  entryName: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  entryMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  entryMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  entryRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  entryKg: {
    ...typography.body,
    fontWeight: "700",
    color: colors.primary[700],
  },
  modalName: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  modalMeta: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  deleteBtn: {
    marginTop: spacing.md,
  },
});
