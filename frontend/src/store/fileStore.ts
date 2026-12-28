import { create } from "zustand";
import type { RepositoryFile } from "../types/repository";

interface FileStore {
  fileTree: RepositoryFile[];
  activeFile: RepositoryFile | null;
  selectedRange: { startLine: number; endLine: number } | null;
  activeSymbol: string | null;
  fileSearchTerm: string;
  setFileTree: (tree: RepositoryFile[]) => void;
  setActiveFile: (file: RepositoryFile | null) => void;
  setSelectedRange: (range: { startLine: number; endLine: number } | null) => void;
  setActiveSymbol: (symbol: string | null) => void;
  setFileSearchTerm: (term: string) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  fileTree: [],
  activeFile: null,
  selectedRange: null,
  activeSymbol: null,
  fileSearchTerm: "",
  setFileTree: (fileTree) => set({ fileTree }),
  setActiveFile: (activeFile) => set({ activeFile }),
  setSelectedRange: (selectedRange) => set({ selectedRange }),
  setActiveSymbol: (activeSymbol) => set({ activeSymbol }),
  setFileSearchTerm: (fileSearchTerm) => set({ fileSearchTerm }),
}));
