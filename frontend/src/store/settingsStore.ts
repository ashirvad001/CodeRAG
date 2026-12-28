import { create } from "zustand";
import type { SettingsState } from "../types/settings";

interface SettingsStore extends SettingsState {
  updateSettings: (partial: Partial<SettingsState>) => void;
  resetSettings: () => void;
}

const defaultSettings: SettingsState = {
  autoRefresh: false,
  branch: "main",
  llmProvider: "groq",
  llmModel: "llama-3.3-70b-versatile",
  temperature: 0.1,
  maxTokens: 2048,
  topK: 8,
  candidateK: 30,
  semanticWeight: 0.6,
  structuralWeight: 0.4,
  rerankingEnabled: true,
  groundingValidationEnabled: true,
  theme: (localStorage.getItem("coderag_theme") as any) || "dark",
  codeFontSize: 13,
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  ...defaultSettings,

  updateSettings: (partial) => {
    if (partial.theme) {
      localStorage.setItem("coderag_theme", partial.theme);
      if (partial.theme === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      } else if (partial.theme === "light") {
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
      } else {
        const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", isDark);
        document.documentElement.classList.toggle("light", !isDark);
      }
    }
    set((state) => ({ ...state, ...partial }));
  },

  resetSettings: () => set(defaultSettings),
}));
