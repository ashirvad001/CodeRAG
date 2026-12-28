import { create } from "zustand";

interface UiStore {
  isAdvancedMode: boolean;
  isSidebarCollapsed: boolean;
  isMobileDrawerOpen: boolean;
  isCommandPaletteOpen: boolean;
  isShortcutsModalOpen: boolean;
  toggleAdvancedMode: () => void;
  setAdvancedMode: (val: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (val: boolean) => void;
  setMobileDrawerOpen: (val: boolean) => void;
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (val: boolean) => void;
  toggleShortcutsModal: () => void;
  setShortcutsModalOpen: (val: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isAdvancedMode: localStorage.getItem("coderag_advanced_mode") === "true",
  isSidebarCollapsed: false,
  isMobileDrawerOpen: false,
  isCommandPaletteOpen: false,
  isShortcutsModalOpen: false,

  toggleAdvancedMode: () =>
    set((state) => {
      const next = !state.isAdvancedMode;
      localStorage.setItem("coderag_advanced_mode", String(next));
      return { isAdvancedMode: next };
    }),

  setAdvancedMode: (val) => {
    localStorage.setItem("coderag_advanced_mode", String(val));
    set({ isAdvancedMode: val });
  },

  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  setSidebarCollapsed: (val) => set({ isSidebarCollapsed: val }),

  setMobileDrawerOpen: (val) => set({ isMobileDrawerOpen: val }),

  toggleCommandPalette: () =>
    set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),

  setCommandPaletteOpen: (val) => set({ isCommandPaletteOpen: val }),

  toggleShortcutsModal: () =>
    set((state) => ({ isShortcutsModalOpen: !state.isShortcutsModalOpen })),

  setShortcutsModalOpen: (val) => set({ isShortcutsModalOpen: val }),
}));
