import React, { useState } from "react";
import { ChevronDown, ChevronRight, CheckCircle2, Cpu } from "lucide-react";
import type { RAGProcessStep, PipelineTiming } from "../../types/chat";

interface RAGProcessStripProps {
  stages?: RAGProcessStep[];
  timing?: PipelineTiming;
  defaultExpanded?: boolean;
}

export const RAGProcessStrip: React.FC<RAGProcessStripProps> = ({
  stages,
  timing,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const defaultStages: RAGProcessStep[] = [
    { name: "Query Analysis", status: "completed", detail: "Extracted intent & symbol targets" },
    { name: "Semantic Search", status: "completed", detail: "30 candidates via FAISS IndexFlatIP" },
    { name: "Structural Search", status: "completed", detail: "20 candidates via AST relationship graph" },
    { name: "RRF Fusion", status: "completed", detail: "Merged candidate lists via 1/(60 + rank)" },
    { name: "Code Reranking", status: "completed", detail: "Selected top-8 chunks by symbol density" },
    { name: "Groq LLM Generation", status: "completed", detail: "Context-grounded answer generation" },
    { name: "Grounding Validation", status: "completed", detail: "Verified repository claims" },
  ];

  const displayStages = stages && stages.length > 0 ? stages : defaultStages;

  return (
    <div className="my-3 rounded-md border border-border/80 bg-bg-secondary/40 text-xs font-mono overflow-hidden">
      {/* Header Strip */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 py-2 bg-bg-secondary/70 hover:bg-bg-secondary transition-colors text-text-secondary hover:text-text-primary"
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-accent" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-text-muted" />
          )}
          <span className="font-semibold text-text-primary flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-accent" />
            RAG Pipeline Trace
          </span>
          <span className="text-text-muted text-[11px]">({displayStages.length} stages)</span>
        </div>

        {timing && (
          <div className="flex items-center gap-3 text-[11px] text-text-muted">
            <span>Retrieval: {timing.retrieval}s</span>
            <span>Gen: {timing.generation}s</span>
            <span className="text-accent font-semibold">Val: {timing.validation}s</span>
          </div>
        )}
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="p-3 space-y-2 border-t border-border/60 bg-bg-primary/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {displayStages.map((stage, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 p-2 rounded bg-bg-card/70 border border-border/40"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary text-[11px] truncate">
                      {stage.name}
                    </span>
                    {stage.latency && (
                      <span className="text-[10px] text-text-muted">{stage.latency}s</span>
                    )}
                  </div>
                  {stage.detail && (
                    <p className="text-[10px] text-text-secondary truncate mt-0.5">
                      {stage.detail}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
