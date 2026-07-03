import React, { useState } from "react";
import { FlatList, StyleSheet } from "react-native";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Input } from "../../src/components/ui/Input";
import { MemberCard } from "../../src/components/cards/MemberCard";
import { Loading } from "../../src/components/ui/Loading";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { useMembers } from "../../src/hooks/useMembers";
import { spacing } from "../../src/theme";

export default function CollectorMembersScreen() {
  const [search, setSearch] = useState("");
  const { data: members, isLoading } = useMembers();

  const filtered = members?.filter(
    (m) =>
      m.profile.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.member_no.includes(search)
  );

  if (isLoading) return <Loading />;

  return (
    <ScreenWrapper padding={false}>
      <Header title="Üyeler" />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Input
            placeholder="Üye ara..."
            value={search}
            onChangeText={setSearch}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="Üye Bulunamadı"
            description={
              search ? "Arama kriterlerine uygun üye yok." : "Kayıtlı üye bulunmuyor."
            }
          />
        }
        renderItem={({ item }) => (
          <MemberCard
            memberNo={item.member_no}
            fullName={item.profile.full_name}
            phone={item.profile.phone ?? undefined}
          />
        )}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
});
