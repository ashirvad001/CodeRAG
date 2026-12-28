import React, { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronRight, RefreshCw } from "lucide-react";

export type ErrorFlavor = "repo-processing" | "backend-unavailable" | "llm-generation" | "generic";

interface ErrorStateProps {
  title?: string;
  message?: string;
  flavor?: ErrorFlavor;
  onRetry?: () => void;
  developerDetails?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  flavor = "generic",
  onRetry,
  developerDetails,
  className = "",
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Flavor defaults if not specified
  const flavorDefaults: Record<ErrorFlavor, { title: string; message: string }> = {
    "repo-processing": {
      title: "Repository Processing Failed",
      message: "Unable to clone and analyze the specified repository. Verify the repository is public and accessible.",
    },
    "backend-unavailable": {
      title: "Backend Service Unavailable",
      message: "Cannot establish connection with the CodeRAG server at the configured endpoint.",
    },
    "llm-generation": {
      title: "AI Generation Error",
      message: "The inference provider encountered an issue while generating a repository-grounded answer.",
    },
    generic: {
      title: "An unexpected error occurred",
      message: "The requested operation could not be completed.",
    },
  };

  const displayTitle = title || flavorDefaults[flavor].title;
  const displayMessage = message || flavorDefaults[flavor].message;

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 rounded-card border border-error/30 bg-error-muted/20 text-center ${className}`}
      role="alert"
    >
      <div className="w-12 h-12 rounded-full bg-error/15 border border-error/30 flex items-center justify-center text-error mb-4">
        <AlertTriangle className="w-6 h-6" />
      </div>

      <h3 className="text-base font-medium text-text-primary mb-1">{displayTitle}</h3>
      <p className="text-sm text-text-secondary max-w-md mb-5">{displayMessage}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-bg-card hover:bg-bg-card-hover border border-border text-sm font-medium text-text-primary transition-colors focus:ring-2 focus:ring-accent"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      )}

      {developerDetails && (
        <div className="mt-5 w-full max-w-lg text-left">
          <button
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors"
          >
            {detailsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span>Developer details</span>
          </button>
          {detailsOpen && (
            <pre className="mt-2 p-3 bg-bg-primary/90 border border-border rounded-md text-xs font-mono text-error/90 overflow-x-auto whitespace-pre-wrap">
              {developerDetails}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
