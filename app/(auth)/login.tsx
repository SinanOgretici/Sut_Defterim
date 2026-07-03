import React, { useState } from "react";
import { View, Text, Image, StyleSheet, Alert, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Input } from "../../src/components/ui/Input";
import { Button } from "../../src/components/ui/Button";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { loginSchema, LoginFormData } from "../../src/utils/validation";
import * as authService from "../../src/services/auth.service";

const logo = require("../../assets/logo.png");

export default function LoginScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      await authService.signIn(data.email, data.password);
    } catch (error: any) {
      Alert.alert("Giriş Hatası", error.message || "Giriş yapılamadı");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper scroll>
      <View style={styles.spacer} />

      <View style={styles.header}>
        <View style={styles.logoShadow}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        </View>
        <Text style={styles.title}>Süt Defterim</Text>
        <Text style={styles.subtitle}>Hesabınıza giriş yapın</Text>
      </View>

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
              placeholder="Şifrenizi girin"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              error={errors.password?.message}
            />
          )}
        />

        <Button
          title="Giriş Yap"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          fullWidth
        />

        <Button
          title="Şifremi Unuttum"
          onPress={() => router.push("/(auth)/forgot-password")}
          variant="ghost"
          fullWidth
          style={styles.forgotButton}
        />
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>veya</Text>
        <View style={styles.dividerLine} />
      </View>

      <Button
        title="Yeni Hesap Oluştur"
        onPress={() => router.push("/(auth)/register")}
        variant="outline"
        fullWidth
        icon="person-add-outline"
      />

      <View style={styles.bottomPad} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  spacer: {
    height: 50,
  },
  header: {
    alignItems: "center",
    marginBottom: spacing["2xl"],
  },
  logoShadow: {
    shadowColor: colors.primary[800],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: spacing.lg,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 28,
  },
  title: {
    ...typography.h2,
    color: colors.primary[800],
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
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
    marginBottom: spacing.xl,
  },
  forgotButton: {
    marginTop: spacing.sm,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textDisabled,
    marginHorizontal: spacing.md,
  },
  bottomPad: {
    height: 40,
  },
});
