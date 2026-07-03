import React, { useState, useMemo } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Input } from "../../src/components/ui/Input";
import { MemberCard } from "../../src/components/cards/MemberCard";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { Badge } from "../../src/components/ui/Badge";
import { useMembers } from "../../src/hooks/useMembers";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { ROLE_LABELS } from "../../src/utils/constants";
import { UserRole } from "../../src/types/database.types";

type RoleFilter = "all" | UserRole;

export default function AdminMembersScreen() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const router = useRouter();
  const { data: members, isLoading } = useMembers();

  const filtered = useMemo(() => {
    if (!members) return [];
    return members.filter((m) => {
      const matchesSearch =
        m.profile.full_name.toLowerCase().includes(search.toLowerCase()) ||
        m.member_no.includes(search);
      const matchesRole =
        roleFilter === "all" || m.profile.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [members, search, roleFilter]);

  const roleCounts = useMemo(() => {
    if (!members) return { all: 0, member: 0, collector: 0, admin: 0 };
    return {
      all: members.length,
      member: members.filter((m) => m.profile.role === "member").length,
      collector: members.filter((m) => m.profile.role === "collector").length,
      admin: members.filter((m) => m.profile.role === "admin").length,
    };
  }, [members]);

  if (isLoading) return <Loading />;

  const filterOptions: { key: RoleFilter; label: string }[] = [
    { key: "all", label: `Tümü (${roleCounts.all})` },
    { key: "member", label: `Üye (${roleCounts.member})` },
    { key: "collector", label: `Toplayıcı (${roleCounts.collector})` },
    { key: "admin", label: `Admin (${roleCounts.admin})` },
  ];

  return (
    <ScreenWrapper padding={false}>
      <Header title="Üye Yönetimi" />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.searchWrap}>
              <Input
                placeholder="Üye ara..."
                value={search}
                onChangeText={setSearch}
              />
            </View>
            <View style={styles.filterRow}>
              {filterOptions.map((opt) => (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.filterChip,
                    roleFilter === opt.key && styles.filterChipActive,
                  ]}
                  onPress={() => setRoleFilter(opt.key)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      roleFilter === opt.key && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="people-outline" title="Üye Bulunamadı" />
        }
        renderItem={({ item }) => (
          <View>
            <MemberCard
              memberNo={item.member_no}
              fullName={item.profile.full_name}
              phone={item.profile.phone ?? undefined}
              onPress={() =>
                router.push({
                  pathname: "/(admin)/member-detail",
                  params: { id: item.id },
                })
              }
            />
            <View style={styles.roleBadge}>
              <Badge
                label={ROLE_LABELS[item.profile.role]}
                variant={
                  item.profile.role === "admin"
                    ? "warning"
                    : item.profile.role === "collector"
                    ? "info"
                    : "success"
                }
              />
            </View>
          </View>
        )}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["3xl"],
  },
  searchWrap: {
    marginBottom: spacing.xs,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.glassLight,
  },
  filterChipActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  filterChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  roleBadge: {
    position: "absolute",
    top: spacing.md,
    right: spacing.xl,
  },
});
