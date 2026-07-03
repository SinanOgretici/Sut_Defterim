import React, { useState } from "react";
import { View, Text, Image, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { registerSchema, RegisterFormData } from "../../src/utils/validation";
import * as authService from "../../src/services/auth.service";

const logo = require("../../assets/logo.png");

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      password: "",
      password_confirm: "",
      cooperative_code: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setLoading(true);

      const cooperative = await authService.lookupCooperativeByCode(
        data.cooperative_code
      );

      await authService.signUp(data.email, data.password, {
        full_name: data.full_name,
        phone: data.phone,
        cooperative_id: cooperative.id,
      });

      await authService.signOut();
      setSuccess(true);
    } catch (error: any) {
      Alert.alert("Kayıt Hatası", error.message || "Kayıt oluşturulamadı");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <ScreenWrapper avoidKeyboard={false}>
        <View style={styles.successContainer}>
          <Image source={logo} style={styles.successLogo} resizeMode="contain" />
          <View style={styles.successCheckWrap}>
            <Ionicons name="checkmark-circle" size={32} color={colors.primary[500]} />
          </View>
          <Text style={styles.successTitle}>Kayıt Başarılı!</Text>
          <Text style={styles.successMessage}>
            Hesabınız başarıyla oluşturuldu.{"\n"}
            Şimdi giriş yapabilirsiniz.
          </Text>
          <Button
            title="Giriş Yap"
            onPress={() => router.replace("/(auth)/login")}
            fullWidth
            icon="log-in-outline"
            style={styles.successButton}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scroll padding={false}>
      <Header title="Kayıt Ol" showBack />
      <View style={styles.container}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary[600]} />
          <Text style={styles.description}>
            Üye olarak kayıt olabilirsiniz. Yönetici veya toplayıcı yetkileri kooperatif yöneticiniz tarafından atanır.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Ad Soyad"
                placeholder="Adınız ve soyadınız"
                value={value}
                onChangeText={onChange}
                error={errors.full_name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Telefon"
                placeholder="05XX XXX XX XX"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
                error={errors.phone?.message}
              />
            )}
          />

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
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Şifre"
                placeholder="En az 6 karakter"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password_confirm"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Şifre (Tekrar)"
                placeholder="Şifrenizi tekrar girin"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                error={errors.password_confirm?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="cooperative_code"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Kooperatif Kodu"
                placeholder="6 haneli kod (örn: 482159)"
                value={value}
                onChangeText={(text) => onChange(text.replace(/\D/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                error={errors.cooperative_code?.message}
              />
            )}
          />

          <Button
            title="Kayıt Ol"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            fullWidth
            style={styles.submitButton}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["4xl"],
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.primary[50],
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.primary[100],
  },
  description: {
    ...typography.bodySmall,
    color: colors.primary[800],
    flex: 1,
    lineHeight: 20,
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
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  successLogo: {
    width: 120,
    height: 120,
    borderRadius: 28,
    marginBottom: spacing.sm,
  },
  successCheckWrap: {
    marginBottom: spacing.lg,
  },
  successTitle: {
    ...typography.h3,
    color: colors.primary[800],
    marginBottom: spacing.md,
    textAlign: "center",
  },
  successMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: spacing["2xl"],
  },
  successButton: {
    marginTop: spacing.md,
  },
});
