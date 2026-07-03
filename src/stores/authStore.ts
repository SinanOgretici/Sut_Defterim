import { create } from "zustand";
import { Session } from "@supabase/supabase-js";
import { Profile, Member, Collector } from "../types/database.types";

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  memberDetails: Member | null;
  collectorDetails: Collector | null;
  loading: boolean;
  initialized: boolean;

  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setMemberDetails: (member: Member | null) => void;
  setCollectorDetails: (collector: Collector | null) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  reset: () => void;
}

const initialState = {
  session: null,
  profile: null,
  memberDetails: null,
  collectorDetails: null,
  loading: true,
  initialized: false,
};

export const useAuthStore = create<AuthState>((set) => ({
  ...initialState,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setMemberDetails: (memberDetails) => set({ memberDetails }),
  setCollectorDetails: (collectorDetails) => set({ collectorDetails }),
  setLoading: (loading) => set({ loading }),
  setInitialized: (initialized) => set({ initialized }),
  reset: () => set(initialState),
}));
