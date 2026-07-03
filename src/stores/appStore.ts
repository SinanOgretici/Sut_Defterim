import { create } from "zustand";
import { Cooperative } from "../types/database.types";

interface AppState {
  cooperative: Cooperative | null;
  setCooperative: (cooperative: Cooperative | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  cooperative: null,
  setCooperative: (cooperative) => set({ cooperative }),
  reset: () => set({ cooperative: null }),
}));
