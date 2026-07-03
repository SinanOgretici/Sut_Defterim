import React, { useEffect } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { queryClient } from "../src/lib/queryClient";
import { useAuth } from "../src/hooks/useAuth";

SplashScreen.preventAutoHideAsync();

function AuthGate() {
  const { session, profile, loading, initialized } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!initialized) return;

    SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === "(auth)";

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (session && profile && inAuthGroup) {
      switch (profile.role) {
        case "admin":
          router.replace("/(admin)/dashboard");
          break;
        case "collector":
          router.replace("/(collector)/home");
          break;
        default:
          router.replace("/(member)/home");
      }
    }
  }, [session, profile, initialized]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <AuthGate />
    </QueryClientProvider>
  );
}
