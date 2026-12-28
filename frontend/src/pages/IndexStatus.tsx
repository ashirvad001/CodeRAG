import React, { useState, useEffect } from "react";
import {
  Database,
  Cpu,
  Sparkles,
  Network,
  HardDrive,
  RefreshCw,
} from "lucide-react";
import { api } from "../services/api";
import type { SystemIndexStatus } from "../types/repository";
import { SYSTEM_INDEX_STATUS } from "../mock/repository";
import { useRepositoryStore } from "../store/repositoryStore";
import { Badge } from "../components/ui/Badge";
import { useToastStore } from "../components/ui/Toast";

export const IndexStatus: React.FC = () => {
  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const [status, setStatus] = useState<SystemIndexStatus>(SYSTEM_INDEX_STATUS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const addToast = useToastStore((s) => s.addToast);

  const fetchStatus = async () => {
    setIsRefreshing(true);
    try {
      const data = await api.getIndexStatus(currentRepo?.id || "demo");
      setStatus(data);
      addToast({ type: "success", message: "Index status refreshed" });
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [currentRepo]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-bg-primary">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              System Telemetry
            </span>
            <Badge variant="success" size="sm">
              Index Online
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-text-primary flex items-center gap-2">
            <Database className="w-5 h-5 text-accent" />
            Repository Index & System Status
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Low-level vector database parameters, embedding dimension configurations, and relationship graph topology.
          </p>
        </div>

        <button
          onClick={fetchStatus}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-bg-card hover:bg-bg-secondary border border-border text-xs font-mono text-text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-accent" : ""}`} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* Grid of 4 Technical Subsystems */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
        {/* 1. FAISS Vector Database */}
        <div className="p-5 rounded-card bg-bg-card border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-text-primary">FAISS Vector Database</h3>
            </div>
            <Badge variant="success" size="sm">Active</Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Index Architecture</span>
              <span className="text-text-primary font-semibold">{status.vectorIndexType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Total Indexed Vectors</span>
              <span className="text-text-primary font-semibold">{status.vectorCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Vector Dimensions</span>
              <span className="text-text-primary font-semibold">{status.vectorDimension} float32</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Similarity Metric</span>
              <span className="text-text-primary font-semibold">Inner Product (Normalized Cosine)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Index File Path</span>
              <span className="text-accent text-[11px] truncate max-w-[200px]">
                {status.diskCachePath}repository.index
              </span>
            </div>
          </div>
        </div>

        {/* 2. Embedding Model */}
        <div className="p-5 rounded-card bg-bg-card border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-text-primary">Embedding Pipeline</h3>
            </div>
            <Badge variant="accent" size="sm">all-MiniLM-L6-v2</Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Encoder Model</span>
              <span className="text-text-primary font-semibold">{status.embeddingModel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Output Dimensionality</span>
              <span className="text-text-primary font-semibold">{status.embeddingDimension} dims</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Normalization</span>
              <span className="text-text-primary font-semibold">L2 Unit Vector Normalized</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Chunk Metadata Map</span>
              <span className="text-accent text-[11px] truncate max-w-[200px]">
                {status.diskCachePath}embedding_metadata.json
              </span>
            </div>
          </div>
        </div>

        {/* 3. LLM Provider & Generation */}
        <div className="p-5 rounded-card bg-bg-card border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <h3 className="text-sm font-semibold text-text-primary">Inference Engine</h3>
            </div>
            <Badge variant="success" size="sm">Online</Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Provider</span>
              <span className="text-text-primary font-semibold">{status.llmProvider}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Active Model Name</span>
              <span className="text-text-primary font-semibold">{status.llmModel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Streaming Protocol</span>
              <span className="text-text-primary font-semibold">Server-Sent Events (SSE)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Context Window Limit</span>
              <span className="text-text-primary font-semibold">128k tokens</span>
            </div>
          </div>
        </div>

        {/* 4. Relationship Graph Metadata */}
        <div className="p-5 rounded-card bg-bg-card border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-green-400" />
              <h3 className="text-sm font-semibold text-text-primary">Relationship Graph</h3>
            </div>
            <Badge variant="accent" size="sm">Persisted</Badge>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">AST Graph Nodes</span>
              <span className="text-text-primary font-semibold">{status.relationshipNodes} symbols</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Relationship Edges</span>
              <span className="text-text-primary font-semibold">{status.relationshipEdges} connections</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Supported Edge Types</span>
              <span className="text-text-primary font-semibold">CALLS, IMPORTS, CONTAINS, USES</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">Graph Persistence</span>
              <span className="text-accent text-[11px] truncate max-w-[200px]">
                {status.diskCachePath}relationship_graph.json
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Disk Storage Information */}
      <div className="p-5 rounded-card bg-bg-card border border-border font-mono text-xs space-y-2">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-accent" />
          Per-Repository Workspace Cache Layout
        </h3>
        <p className="text-text-secondary font-sans text-xs">
          Each repository is isolated within a dedicated workspace directory on the backend host:
        </p>
        <pre className="p-3 bg-bg-primary border border-border rounded-md text-[11px] text-text-secondary leading-relaxed overflow-x-auto">
{`data/repositories/${status.repositoryId}/
  ├── source/                 # Cloned repository working copy
  ├── chunks.json             # 55 AST-aware code chunks with lexical symbol metadata
  ├── relationship_graph.json # 128 edges (call trees, class hierarchy, imports)
  ├── repository.index        # Serialized FAISS IndexFlatIP index
  ├── embedding_metadata.json # Chunk ID to FAISS vector slot mapping
  └── manifest.json           # Repository fingerprint and configuration summary`}
        </pre>
      </div>
    </div>
  );
};
