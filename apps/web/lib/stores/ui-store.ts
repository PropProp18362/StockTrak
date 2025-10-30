"use client";

import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: (open?: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  toggleSidebar: (open) =>
    set((state) => ({
      sidebarOpen: typeof open === "boolean" ? open : !state.sidebarOpen
    }))
}));
