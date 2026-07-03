import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "../src/components/ui/Button";
import { colors, typography, spacing } from "../src/theme";

export default function NotFound() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sayfa Bulunamadı</Text>
      <Text style={styles.description}>
        Aradığınız sayfa mevcut değil.
      </Text>
      <Button
        title="Ana Sayfaya Dön"
        onPress={() => router.replace("/")}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing["3xl"],
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  button: {
    minWidth: 200,
  },
});
