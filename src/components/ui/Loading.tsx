import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { colors, typography, spacing } from "../../theme";

interface LoadingProps {
  message?: string;
}

export function Loading({ message = "Yükleniyor..." }: LoadingProps) {
  return (
    <View style={styles.container}>
      <View style={styles.spinnerWrap}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  spinnerWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.primary[700],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xl,
  },
});
