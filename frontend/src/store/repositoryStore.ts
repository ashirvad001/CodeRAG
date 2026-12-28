import { create } from "zustand";
import type { Repository, ProcessingStep } from "../types/repository";

interface RepositoryStore {
  currentRepo: Repository | null;
  repositories: Repository[];
  currentBranch: string;
  isIndexing: boolean;
  indexingSteps: ProcessingStep[];
  setCurrentRepo: (repo: Repository | null) => void;
  setRepositories: (repos: Repository[]) => void;
  setCurrentBranch: (branch: string) => void;
  setIsIndexing: (isIndexing: boolean) => void;
  setIndexingSteps: (steps: ProcessingStep[]) => void;
  updateStep: (stepId: string, update: Partial<ProcessingStep>) => void;
}

export const useRepositoryStore = create<RepositoryStore>((set) => ({
  currentRepo: null,
  repositories: [],
  currentBranch: "main",
  isIndexing: false,
  indexingSteps: [],
  setCurrentRepo: (repo) => set({ currentRepo: repo, currentBranch: repo?.branch || "main" }),
  setRepositories: (repos) => set({ repositories: repos }),
  setCurrentBranch: (branch) => set({ currentBranch: branch }),
  setIsIndexing: (isIndexing) => set({ isIndexing }),
  setIndexingSteps: (steps) => set({ indexingSteps: steps }),
  updateStep: (stepId, update) =>
    set((state) => ({
      indexingSteps: state.indexingSteps.map((step) =>
        step.id === stepId ? { ...step, ...update } : step
      ),
    })),
}));
