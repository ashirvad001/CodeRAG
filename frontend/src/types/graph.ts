export type GraphNodeType = "file" | "class" | "function" | "method" | "module" | "dependency";

export type GraphEdgeType = "CALLS" | "IMPORTS" | "USES" | "CONTAINS" | "DEPENDS_ON";

export interface ArchitectureNodeData {
  label: string;
  type: GraphNodeType;
  filePath: string;
  startLine?: number;
  endLine?: number;
  symbol?: string;
  signature?: string;
  language?: string;
  docstring?: string;
  callsCount?: number;
  calledByCount?: number;
}

export interface GraphNode {
  id: string;
  type?: string;
  data: ArchitectureNodeData;
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  label?: GraphEdgeType;
  animated?: boolean;
  data?: {
    relationshipType: GraphEdgeType;
  };
}

export interface ArchitectureGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  stats: {
    totalNodes: number;
    totalEdges: number;
    classesCount: number;
    functionsCount: number;
    methodsCount: number;
    filesCount: number;
  };
}
