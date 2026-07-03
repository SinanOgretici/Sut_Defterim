import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography, spacing, borderRadius } from "../../theme";
import { formatTimeAgo } from "../../utils/formatting";

interface CollectorCardProps {
  name: string;
  vehiclePlate?: string;
  isOnDuty: boolean;
  lastSeen?: string;
  onPress?: () => void;
}

export function CollectorCard({
  name,
  vehiclePlate,
  isOnDuty,
  lastSeen,
  onPress,
}: CollectorCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.left}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isOnDuty ? colors.success : colors.neutral[400] },
          ]}
        />
        <View style={styles.icon}>
          <Ionicons name="car" size={22} color={colors.primary[600]} />
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.metaRow}>
          {vehiclePlate && (
            <Text style={styles.meta}>{vehiclePlate}</Text>
          )}
          <Text style={styles.meta}>
            {isOnDuty ? "Görevde" : "Görevde değil"}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        {lastSeen && (
          <Text style={styles.lastSeen}>{formatTimeAgo(lastSeen)}</Text>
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
  },
  left: {
    position: "relative",
    marginRight: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
  },
  statusDot: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surfaceSolid,
    zIndex: 1,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: 2,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  lastSeen: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
