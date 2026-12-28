import React, { useState } from "react";
import {
  Cpu,
  Search,
  Layers,
  Clock,
  ChevronDown,
  ChevronRight,
  FileCode,
} from "lucide-react";
import { api } from "../services/api";
import type { RetrievalTrace } from "../types/retrieval";
import { useRepositoryStore } from "../store/repositoryStore";
import { useChatStore } from "../store/chatStore";
import { MOCK_RETRIEVAL_TRACE } from "../mock/retrieval";
import { CodeHighlighter } from "../components/code/CodeHighlighter";
import { Badge } from "../components/ui/Badge";
import { SUGGESTED_QUESTIONS } from "../mock/chat";

export const Retrieval: React.FC = () => {
  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const { openSourceInspector } = useChatStore();

  const [trace, setTrace] = useState<RetrievalTrace>(MOCK_RETRIEVAL_TRACE);
  const [selectedQuery, setSelectedQuery] = useState(MOCK_RETRIEVAL_TRACE.query);
  const [expandedChunkId, setExpandedChunkId] = useState<string | null>("chunk-app-predict");
  const [activeStageFilter, setActiveStageFilter] = useState<"final" | "all">("final");

  const handleQueryChange = async (q: string) => {
    setSelectedQuery(q);
    try {
      const data = await api.getRetrievalTrace(currentRepo?.id || "demo", q);
      setTrace(data);
    } catch {
      // Keep existing trace
    }
  };

  const displayedCandidates =
    activeStageFilter === "final" ? trace.finalContext : trace.candidates;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-bg-primary">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              RAG Observability & Diagnostics
            </span>
            <Badge variant="accent" size="sm">
              Advanced Mode
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-text-primary flex items-center gap-2">
            <Cpu className="w-5 h-5 text-accent" />
            Retrieval & Grounding Inspector
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Analyze hybrid candidate pools, Reciprocal Rank Fusion (RRF), code reranking, and grounding validation.
          </p>
        </div>

        {/* Query debug preset picker */}
        <div className="flex items-center gap-2">
          <select
            value={selectedQuery}
            onChange={(e) => handleQueryChange(e.target.value)}
            className="bg-bg-card border border-border text-xs font-mono text-text-primary px-3 py-2 rounded-md outline-none focus:border-accent"
            aria-label="Select query to inspect"
          >
            {SUGGESTED_QUESTIONS.slice(0, 4).map((q, i) => (
              <option key={i} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Latency Breakdown Bar */}
      <div className="bg-bg-card border border-border rounded-card p-4 shadow-panel">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold font-mono text-text-primary flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-accent" />
            Per-Stage Latency Breakdown
          </h3>
          <span className="text-xs font-mono text-text-secondary">
            Total End-to-End: <strong className="text-text-primary">{trace.timing.total}s</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-2.5 bg-bg-secondary/60 rounded border border-border">
            <span className="text-[10px] font-mono uppercase text-text-muted">1. Hybrid Retrieval</span>
            <p className="text-sm font-mono font-semibold text-text-primary mt-0.5">
              {trace.timing.retrieval}s
            </p>
            <span className="text-[10px] text-text-muted">FAISS + AST Fusion</span>
          </div>
          <div className="p-2.5 bg-bg-secondary/60 rounded border border-border">
            <span className="text-[10px] font-mono uppercase text-text-muted">2. Groq LLM Gen</span>
            <p className="text-sm font-mono font-semibold text-text-primary mt-0.5">
              {trace.timing.generation}s
            </p>
            <span className="text-[10px] text-text-muted">Streamed token output</span>
          </div>
          <div className="p-2.5 bg-bg-secondary/60 rounded border border-accent/40 bg-accent/5">
            <span className="text-[10px] font-mono uppercase text-accent font-semibold">
              3. Grounding Validation
            </span>
            <p className="text-sm font-mono font-semibold text-accent mt-0.5">
              {trace.timing.validation}s
            </p>
            <span className="text-[10px] text-text-muted">Active bottleneck (NILC)</span>
          </div>
          <div className="p-2.5 bg-bg-secondary/60 rounded border border-border">
            <span className="text-[10px] font-mono uppercase text-text-muted">4. Grounding Confidence</span>
            <p className="text-sm font-mono font-semibold text-success mt-0.5">
              {Math.round(trace.confidence.score * 100)}%
            </p>
            <span className="text-[10px] text-text-muted">All claims corroborated</span>
          </div>
        </div>
      </div>

      {/* Query Analysis & Validation Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Query Analysis */}
        <div className="p-4 rounded-card bg-bg-card border border-border space-y-3">
          <h3 className="text-xs font-semibold font-mono text-text-primary flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-accent" />
            Query Analysis
          </h3>

          <div className="space-y-2 text-xs font-mono">
            <div>
              <span className="text-text-muted text-[11px] block">Extracted Intent</span>
              <p className="text-text-primary mt-0.5">{trace.queryAnalysis.intent}</p>
            </div>

            <div>
              <span className="text-text-muted text-[11px] block">Detected Target Symbols</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {trace.queryAnalysis.detectedSymbols.map((sym, i) => (
                  <Badge key={i} variant="accent" size="sm">
                    {sym}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <span className="text-text-muted text-[11px] block">Target Source Files</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {trace.queryAnalysis.detectedFiles.map((f, i) => (
                  <Badge key={i} variant="default" size="sm">
                    {f}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Retrieval Funnel Pipeline */}
        <div className="lg:col-span-2 p-4 rounded-card bg-bg-card border border-border">
          <h3 className="text-xs font-semibold font-mono text-text-primary mb-3 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-accent" />
            Retrieval Candidate Funnel
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono">
            <div className="p-3 rounded bg-bg-secondary border border-border">
              <span className="text-[10px] text-text-muted uppercase">Semantic</span>
              <p className="text-lg font-bold text-text-primary mt-1">
                {trace.stageCounts.semanticSearchCount}
              </p>
              <span className="text-[10px] text-text-muted">FAISS vectors</span>
            </div>

            <div className="p-3 rounded bg-bg-secondary border border-border">
              <span className="text-[10px] text-text-muted uppercase">Structural</span>
              <p className="text-lg font-bold text-text-primary mt-1">
                {trace.stageCounts.structuralSearchCount}
              </p>
              <span className="text-[10px] text-text-muted">AST call graph</span>
            </div>

            <div className="p-3 rounded bg-bg-secondary border border-border">
              <span className="text-[10px] text-text-muted uppercase">RRF Fusion</span>
              <p className="text-lg font-bold text-accent mt-1">
                {trace.stageCounts.rrfFusionCount}
              </p>
              <span className="text-[10px] text-text-muted">Fused pool</span>
            </div>

            <div className="p-3 rounded bg-bg-secondary border border-border">
              <span className="text-[10px] text-text-muted uppercase">Reranked</span>
              <p className="text-lg font-bold text-text-primary mt-1">
                {trace.stageCounts.rerankedCount}
              </p>
              <span className="text-[10px] text-text-muted">Code-aware</span>
            </div>

            <div className="p-3 rounded bg-accent/15 border border-accent/40 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-indigo-300 uppercase font-semibold">Final Context</span>
              <p className="text-lg font-bold text-indigo-200 mt-1">
                {trace.stageCounts.finalContextCount}
              </p>
              <span className="text-[10px] text-indigo-300">Prompt context</span>
            </div>
          </div>
        </div>
      </div>

      {/* Retrieved Code Chunks & Scoring Table */}
      <div className="p-4 rounded-card bg-bg-card border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Candidate Chunks & Scoring Breakdown
            </h3>
            <p className="text-xs text-text-secondary">
              Inspect semantic vector scores, structural graph scores, RRF rank fusion, and final reranker values
            </p>
          </div>

          <div className="flex items-center gap-1 bg-bg-secondary p-1 rounded border border-border self-start">
            <button
              onClick={() => setActiveStageFilter("final")}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                activeStageFilter === "final"
                  ? "bg-accent text-white font-medium"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Top-K Context ({trace.finalContext.length})
            </button>
            <button
              onClick={() => setActiveStageFilter("all")}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                activeStageFilter === "all"
                  ? "bg-accent text-white font-medium"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              All Pool ({trace.candidates.length})
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {displayedCandidates.map((chunk, idx) => {
            const isExpanded = expandedChunkId === chunk.chunkId;
            return (
              <div
                key={chunk.chunkId}
                className="rounded-md border border-border/80 bg-bg-secondary/40 overflow-hidden font-mono text-xs transition-colors hover:border-border-highlight"
              >
                {/* Chunk Row Bar */}
                <div
                  onClick={() => setExpandedChunkId(isExpanded ? null : chunk.chunkId)}
                  className="flex items-center justify-between p-3 cursor-pointer bg-bg-secondary/60 hover:bg-bg-secondary"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-4">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-accent shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                    )}
                    <span className="text-text-muted font-bold">#{idx + 1}</span>
                    <FileCode className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="font-semibold text-text-primary truncate">
                      {chunk.filePath}
                    </span>
                    <span className="text-text-secondary truncate hidden sm:inline">
                      • {chunk.symbol}
                    </span>
                    <span className="text-text-muted text-[11px] hidden md:inline">
                      (L{chunk.startLine}–{chunk.endLine})
                    </span>
                  </div>

                  {/* Score Badges */}
                  <div className="flex items-center gap-2 shrink-0 text-[11px]">
                    <div className="hidden lg:flex items-center gap-3 mr-2">
                      <span title="FAISS cosine similarity">
                        Sem: <strong className="text-text-primary">{chunk.semanticScore.toFixed(3)}</strong>
                      </span>
                      <span title="AST graph proximity">
                        Struct: <strong className="text-text-primary">{chunk.structuralScore.toFixed(3)}</strong>
                      </span>
                      <span title="Reciprocal Rank Fusion">
                        RRF: <strong className="text-text-primary">{chunk.rrfScore.toFixed(4)}</strong>
                      </span>
                    </div>

                    <span className="px-2 py-0.5 rounded bg-accent/15 text-indigo-300 border border-accent/30 font-semibold" title="Final code reranker score">
                      Rerank: {chunk.rerankerScore.toFixed(3)}
                    </span>

                    {chunk.inFinalContext && (
                      <Badge variant="success" size="sm">
                        Context
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Expanded Chunk Details and Code Preview */}
                {isExpanded && (
                  <div className="p-4 border-t border-border bg-bg-primary/70 space-y-3">
                    <div className="flex items-center justify-between text-xs font-sans">
                      <span className="text-text-secondary">
                        Symbol: <strong className="font-mono text-text-primary">{chunk.symbol}</strong> ({chunk.symbolType})
                      </span>
                      <button
                        onClick={() =>
                          openSourceInspector({
                            filePath: chunk.filePath,
                            symbol: chunk.symbol,
                            symbolType: chunk.symbolType,
                            startLine: chunk.startLine,
                            endLine: chunk.endLine,
                            snippet: chunk.content,
                          })
                        }
                        className="text-xs text-accent hover:text-accent-hover font-mono underline"
                      >
                        Inspect Full File
                      </button>
                    </div>

                    <CodeHighlighter
                      code={chunk.content}
                      language="python"
                      startLine={chunk.startLine}
                      showLineNumbers={true}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
