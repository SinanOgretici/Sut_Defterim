import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../theme";
import { formatLt } from "../../utils/formatting";

interface MemberCardProps {
  memberNo: string;
  fullName: string;
  todayKg?: number;
  phone?: string;
  onPress?: () => void;
}

export function MemberCard({
  memberNo,
  fullName,
  todayKg,
  phone,
  onPress,
}: MemberCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {fullName.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.meta}>
          {memberNo}
          {phone ? ` · ${phone}` : ""}
        </Text>
      </View>

      <View style={styles.right}>
        {todayKg !== undefined ? (
          <Text style={styles.todayKg}>{formatLt(todayKg)}</Text>
        ) : (
          <Text style={styles.noEntry}>--</Text>
        )}
        <Ionicons
          name="chevron-forward"
          size={18}
          color={colors.textDisabled}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.primary[200],
  },
  avatarText: {
    ...typography.body,
    fontWeight: "800",
    color: colors.primary[700],
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  todayKg: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: colors.primary[600],
  },
  noEntry: {
    ...typography.bodySmall,
    color: colors.textDisabled,
  },
});
