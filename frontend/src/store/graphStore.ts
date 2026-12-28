import { create } from "zustand";

interface GraphStore {
  selectedNodeId: string | null;
  nodeTypeFilter: string;
  edgeTypeFilter: string;
  searchQuery: string;
  setSelectedNodeId: (id: string | null) => void;
  setNodeTypeFilter: (filter: string) => void;
  setEdgeTypeFilter: (filter: string) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

export const useGraphStore = create<GraphStore>((set) => ({
  selectedNodeId: null,
  nodeTypeFilter: "all",
  edgeTypeFilter: "all",
  searchQuery: "",
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setNodeTypeFilter: (nodeTypeFilter) => set({ nodeTypeFilter }),
  setEdgeTypeFilter: (edgeTypeFilter) => set({ edgeTypeFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () =>
    set({
      selectedNodeId: null,
      nodeTypeFilter: "all",
      edgeTypeFilter: "all",
      searchQuery: "",
    }),
}));
