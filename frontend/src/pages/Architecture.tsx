import React, { useMemo, useCallback } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Search,
  Layers,
  Code,
  FileCode,
  GitFork,
  Filter,
  Info,
} from "lucide-react";
import { MOCK_GRAPH_DATA } from "../mock/graph";
import { useGraphStore } from "../store/graphStore";
import { useChatStore } from "../store/chatStore";
import type { ArchitectureNodeData } from "../types/graph";

// Custom Node Component with technical developer aesthetics
const CustomArchitectureNode = ({ data, selected }: { data: any; selected?: boolean }) => {
  const nodeData = (data || {}) as ArchitectureNodeData;

  const getNodeStyles = (type: string) => {
    switch (type) {
      case "class":
        return {
          border: "border-purple-500/60",
          bg: "bg-purple-950/40",
          icon: <Layers className="w-3.5 h-3.5 text-purple-400" />,
          badge: "text-purple-300 bg-purple-900/50",
        };
      case "function":
      case "method":
        return {
          border: "border-indigo-500/60",
          bg: "bg-indigo-950/40",
          icon: <Code className="w-3.5 h-3.5 text-accent" />,
          badge: "text-indigo-300 bg-indigo-900/50",
        };
      case "file":
        return {
          border: "border-emerald-500/60",
          bg: "bg-emerald-950/40",
          icon: <FileCode className="w-3.5 h-3.5 text-emerald-400" />,
          badge: "text-emerald-300 bg-emerald-900/50",
        };
      case "dependency":
        return {
          border: "border-amber-500/60",
          bg: "bg-amber-950/40",
          icon: <GitFork className="w-3.5 h-3.5 text-amber-400" />,
          badge: "text-amber-300 bg-amber-900/50",
        };
      default:
        return {
          border: "border-border",
          bg: "bg-bg-card",
          icon: <Code className="w-3.5 h-3.5 text-text-secondary" />,
          badge: "text-text-secondary bg-bg-secondary",
        };
    }
  };

  const styles = getNodeStyles(nodeData.type);

  return (
    <div
      className={`px-3 py-2 rounded-lg border shadow-lg backdrop-blur-md min-w-[180px] max-w-[260px] transition-all ${
        styles.bg
      } ${styles.border} ${
        selected ? "ring-2 ring-accent scale-105" : "hover:border-accent/80"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-border !w-2 !h-2" />

      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5 min-w-0">
          {styles.icon}
          <span className="font-mono text-xs font-semibold text-text-primary truncate">
            {nodeData.label}
          </span>
        </div>
        <span
          className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded font-medium ${styles.badge}`}
        >
          {nodeData.type}
        </span>
      </div>

      {nodeData.filePath && (
        <p className="text-[10px] font-mono text-text-muted truncate mt-0.5">
          {nodeData.filePath} {nodeData.startLine && `(L${nodeData.startLine})`}
        </p>
      )}

      <Handle type="source" position={Position.Bottom} className="!bg-border !w-2 !h-2" />
    </div>
  );
};

const nodeTypes = {
  custom: CustomArchitectureNode,
};

export const Architecture: React.FC = () => {
  const {
    nodeTypeFilter,
    setNodeTypeFilter,
    searchQuery,
    setSearchQuery,
    resetFilters,
  } = useGraphStore();

  const { openSourceInspector } = useChatStore();

  // Filter nodes according to search and type filter
  const filteredNodes = useMemo(() => {
    return MOCK_GRAPH_DATA.nodes
      .filter((node) => {
        if (nodeTypeFilter !== "all" && node.data.type !== nodeTypeFilter) {
          return false;
        }
        if (
          searchQuery &&
          !node.data.label.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !node.data.filePath.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .map((n) => ({
        ...n,
        type: "custom",
      }));
  }, [nodeTypeFilter, searchQuery]);

  // Edges that connect visible nodes
  const filteredEdges = useMemo(() => {
    const visibleNodeIds = new Set(filteredNodes.map((n) => n.id));
    return MOCK_GRAPH_DATA.edges
      .filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target))
      .map((edge) => {
        let strokeColor = "#6366F1";
        let strokeDasharray: string | undefined = undefined;

        if (edge.label === "CALLS") {
          strokeColor = "#22C55E";
        } else if (edge.label === "IMPORTS") {
          strokeColor = "#818CF8";
          strokeDasharray = "4,4";
        } else if (edge.label === "CONTAINS") {
          strokeColor = "#A855F7";
        } else if (edge.label === "DEPENDS_ON") {
          strokeColor = "#F59E0B";
          strokeDasharray = "2,2";
        }

        return {
          ...edge,
          style: { stroke: strokeColor, strokeWidth: 1.5, strokeDasharray },
          markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor },
        };
      });
  }, [filteredNodes]);

  const [nodes, , onNodesChange] = useNodesState(filteredNodes as any);
  const [edges, , onEdgesChange] = useEdgesState(filteredEdges as any);

  const handleNodeClick = useCallback(
    (_: any, node: any) => {
      const data = node.data as ArchitectureNodeData;
      openSourceInspector({
        filePath: data.filePath,
        symbol: data.label,
        symbolType: data.type,
        startLine: data.startLine || 1,
        endLine: data.endLine || 50,
      });
    },
    [openSourceInspector]
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#090d13] relative">
      {/* Top Filter and Search Bar */}
      <div className="p-3 border-b border-border bg-bg-card/90 backdrop-blur z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
          <div className="relative w-full flex items-center">
            <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find symbol or file in graph..."
              className="w-full pl-8 pr-3 py-1.5 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary placeholder-text-muted outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] font-mono text-text-muted mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {["all", "class", "function", "method", "file", "dependency"].map((type) => (
            <button
              key={type}
              onClick={() => setNodeTypeFilter(type)}
              className={`px-2.5 py-1 rounded text-xs font-mono capitalize transition-all ${
                nodeTypeFilter === type
                  ? "bg-accent text-white font-medium"
                  : "bg-bg-secondary text-text-secondary hover:text-text-primary hover:bg-bg-card-hover border border-border"
              }`}
            >
              {type}
            </button>
          ))}
          {nodeTypeFilter !== "all" || searchQuery ? (
            <button
              onClick={resetFilters}
              className="px-2 py-1 text-xs font-mono text-accent hover:underline ml-1"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1 w-full h-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes as any}
          onNodeClick={handleNodeClick}
          fitView
          colorMode="dark"
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1C2430" gap={18} size={1} />
          <Controls className="!bg-bg-card !border-border [&>button]:!border-border [&>button]:!text-text-primary" />
          <MiniMap
            className="!bg-bg-card/90 !border-border !rounded-md"
            nodeColor="#6366F1"
            maskColor="rgba(11, 15, 20, 0.7)"
          />
        </ReactFlow>

        {/* Bottom Floating Legend */}
        <div className="absolute bottom-4 left-4 z-10 bg-bg-card/90 border border-border/80 backdrop-blur rounded-card p-3 text-[11px] font-mono shadow-panel max-w-sm hidden sm:block">
          <div className="text-text-primary font-semibold mb-2 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-accent" />
            Relationship Edge Types
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[#22C55E]" />
              <span>CALLS (invocation)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[#818CF8] border-b border-dashed border-[#818CF8]" />
              <span>IMPORTS (module)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[#A855F7]" />
              <span>CONTAINS (ast child)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[#F59E0B]" />
              <span>DEPENDS_ON (package)</span>
            </div>
          </div>
          <p className="text-[10px] text-text-muted mt-2">
            Click any node to inspect source code in the side drawer.
          </p>
        </div>
      </div>
    </div>
  );
};
