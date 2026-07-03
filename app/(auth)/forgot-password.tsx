import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import * as authService from "../../src/services/auth.service";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { control, handleSubmit } = useForm({
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: { email: string }) => {
    try {
      setLoading(true);
      await authService.resetPassword(data.email);
      Alert.alert(
        "Email Gönderildi",
        "Şifre sıfırlama bağlantısı email adresinize gönderildi.",
        [{ text: "Tamam", onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert("Hata", error.message || "İşlem başarısız");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper scroll>
      <Header title="Şifremi Unuttum" showBack />
      <View style={styles.container}>
        <View style={styles.iconWrap}>
          <Ionicons name="lock-open-outline" size={36} color={colors.primary[500]} />
        </View>
        <Text style={styles.description}>
          Email adresinizi girin, şifre sıfırlama bağlantısı göndereceğiz.
        </Text>

        <View style={styles.formCard}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Email"
                placeholder="ornek@email.com"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
          />

          <Button
            title="Sıfırlama Bağlantısı Gönder"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            fullWidth
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing["3xl"],
    alignItems: "center",
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    lineHeight: 24,
    textAlign: "center",
  },
  formCard: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.6)",
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    width: "100%",
  },
});
