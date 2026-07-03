import { useEffect } from "react";
import { useAuthStore } from "../stores/authStore";
import { useAppStore } from "../stores/appStore";
import { supabase } from "../lib/supabase";
import * as authService from "../services/auth.service";
import * as cooperativeService from "../services/cooperative.service";

export function useAuth() {
  const {
    session,
    profile,
    memberDetails,
    collectorDetails,
    loading,
    initialized,
    setSession,
    setProfile,
    setMemberDetails,
    setCollectorDetails,
    setLoading,
    setInitialized,
    reset: resetAuth,
  } = useAuthStore();

  const { setCooperative, reset: resetApp } = useAppStore();

  useEffect(() => {
    if (initialized) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        loadUserData(session.user.id);
      } else {
        setLoading(false);
        setInitialized(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadUserData(session.user.id);
      } else {
        resetAuth();
        resetApp();
        setLoading(false);
        setInitialized(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadUserData(userId: string) {
    try {
      const profileData = await authService.getProfile(userId);
      setProfile(profileData);

      if (profileData) {
        const coop = await cooperativeService.getCooperative(
          profileData.cooperative_id
        );
        setCooperative(coop);

        if (profileData.role === "member") {
          const member = await authService.getMemberDetails(profileData.id);
          setMemberDetails(member);
        } else if (profileData.role === "collector") {
          const collector = await authService.getCollectorDetails(profileData.id);
          setCollectorDetails(collector);
        }
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }

  return {
    session,
    profile,
    memberDetails,
    collectorDetails,
    loading,
    initialized,
    isAuthenticated: !!session,
    role: profile?.role ?? null,
    cooperativeId: profile?.cooperative_id ?? null,
  };
}
