import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  title?: string;
  description?: string;
  progress?: number;
  inline?: boolean;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = "Analyzing code structure...",
  description,
  progress,
  inline = false,
  className = "",
}) => {
  if (inline) {
    return (
      <div className={`flex items-center gap-2 text-text-secondary text-sm ${className}`} role="status">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        <span>{title}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 rounded-card border border-border bg-bg-card/60 text-center ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-border-subtle flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      </div>
      <h3 className="text-base font-medium text-text-primary mb-1">{title}</h3>
      {description && <p className="text-sm text-text-secondary max-w-sm mb-3">{description}</p>}
      {progress !== undefined && (
        <div className="w-48 bg-border rounded-full h-1.5 overflow-hidden mt-2">
          <div
            className="bg-accent h-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </div>
  );
};
