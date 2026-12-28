import React from "react";
import { CheckCircle2, Loader2, Circle, AlertCircle, ArrowRight } from "lucide-react";
import type { ProcessingStep, Repository } from "../../types/repository";
import { Button } from "../ui/Button";

interface ProcessingPipelineProps {
  steps: ProcessingStep[];
  repository: Repository | null;
  onComplete: () => void;
  onRetry?: () => void;
}

export const ProcessingPipeline: React.FC<ProcessingPipelineProps> = ({
  steps,
  repository,
  onComplete,
  onRetry,
}) => {
  const isFailed = steps.some((s) => s.status === "failed");
  const isAllCompleted = steps.length > 0 && steps.every((s) => s.status === "completed");

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Steps List */}
      <div className="bg-bg-card border border-border rounded-card p-6 shadow-panel">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {isAllCompleted ? "Repository Ready" : isFailed ? "Repository Processing Failed" : "Indexing Repository Pipeline"}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {repository ? repository.url : "https://github.com/pvats2006/Image-Classification-ML"}
            </p>
          </div>
          {isFailed && onRetry && (
            <Button variant="danger" size="sm" onClick={onRetry}>
              Retry Indexing
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {steps.map((step) => {
            return (
              <div
                key={step.id}
                className="flex items-start gap-3.5 p-2.5 rounded-md hover:bg-bg-secondary/40 transition-colors"
              >
                {/* Status Icon */}
                <div className="mt-0.5 shrink-0">
                  {step.status === "completed" && (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  )}
                  {step.status === "running" && (
                    <Loader2 className="w-4 h-4 text-accent animate-spin" />
                  )}
                  {step.status === "pending" && (
                    <Circle className="w-4 h-4 text-text-muted/50" />
                  )}
                  {step.status === "failed" && (
                    <AlertCircle className="w-4 h-4 text-error" />
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-medium ${
                        step.status === "completed"
                          ? "text-text-primary"
                          : step.status === "running"
                          ? "text-accent font-semibold"
                          : step.status === "failed"
                          ? "text-error"
                          : "text-text-muted"
                      }`}
                    >
                      {step.title}
                    </span>
                    {step.duration !== undefined && step.status === "completed" && (
                      <span className="text-[11px] font-mono text-text-muted">
                        {step.duration.toFixed(2)}s
                      </span>
                    )}
                    {step.status === "running" && step.progress !== undefined && (
                      <span className="text-[11px] font-mono text-accent">
                        {step.progress}%
                      </span>
                    )}
                  </div>

                  {step.details && (
                    <p className="text-[11px] text-text-secondary mt-0.5 truncate font-mono">
                      {step.details}
                    </p>
                  )}

                  {/* Progress bar if running */}
                  {step.status === "running" && step.progress !== undefined && (
                    <div className="w-full bg-border rounded-full h-1 mt-2 overflow-hidden">
                      <div
                        className="bg-accent h-full transition-all duration-300"
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ready State Summary Table */}
      {isAllCompleted && repository && (
        <div className="bg-bg-card border border-success/30 rounded-card p-6 shadow-glow-accent animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-success/15 border border-success/30 flex items-center justify-center text-success">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary">
                Repository Indexing Completed
              </h3>
              <p className="text-xs text-text-secondary">
                Code representation, FAISS vector index, and relationship graphs are fully loaded.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="p-3 bg-bg-secondary/60 rounded-md border border-border">
              <span className="text-[10px] font-mono uppercase text-text-muted">Files</span>
              <p className="text-lg font-mono font-semibold text-text-primary mt-0.5">
                {repository.files}
              </p>
            </div>
            <div className="p-3 bg-bg-secondary/60 rounded-md border border-border">
              <span className="text-[10px] font-mono uppercase text-text-muted">Code Chunks</span>
              <p className="text-lg font-mono font-semibold text-text-primary mt-0.5">
                {repository.chunks}
              </p>
            </div>
            <div className="p-3 bg-bg-secondary/60 rounded-md border border-border">
              <span className="text-[10px] font-mono uppercase text-text-muted">Vector DB</span>
              <p className="text-xs font-mono font-semibold text-text-primary mt-1 truncate">
                {repository.vectorDb}
              </p>
            </div>
            <div className="p-3 bg-bg-secondary/60 rounded-md border border-border">
              <span className="text-[10px] font-mono uppercase text-text-muted">LLM Provider</span>
              <p className="text-xs font-mono font-semibold text-text-primary mt-1 truncate">
                {repository.llmModel}
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full gap-2 font-medium"
            onClick={onComplete}
          >
            <span>Start Asking Questions</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
