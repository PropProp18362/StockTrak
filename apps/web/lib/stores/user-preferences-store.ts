"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserPreferencesDTO } from "@acme/api-client";

interface UserPreferencesState {
  preferences: UserPreferencesDTO | null;
  setPreferences: (preferences: UserPreferencesDTO) => void;
  updatePreferences: (updates: Partial<UserPreferencesDTO>) => void;
  clearPreferences: () => void;
}

const defaultPreferences: UserPreferencesDTO = {
  id: "default",
  investmentGoals: [],
  riskTolerance: "moderate",
  preferredSectors: [],
  notificationSettings: {
    insights: true,
    ipos: true,
    recommendations: true,
    alerts: true,
  },
};

export const useUserPreferencesStore = create<UserPreferencesState>()(
  persist(
    (set, get) => ({
      preferences: null,
      
      setPreferences: (preferences) => {
        set({ preferences });
      },
      
      updatePreferences: (updates) => {
        const current = get().preferences || defaultPreferences;
        const updated = { ...current, ...updates };
        set({ preferences: updated });
      },
      
      clearPreferences: () => {
        set({ preferences: null });
      },
    }),
    {
      name: "user-preferences-storage",
      partialize: (state) => ({ preferences: state.preferences }),
    }
  )
);