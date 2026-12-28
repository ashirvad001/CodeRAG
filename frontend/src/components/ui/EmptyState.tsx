import React from "react";
import { FolderGit2 } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = <FolderGit2 className="w-8 h-8 text-text-muted" />,
  title,
  description,
  action,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-10 rounded-card border border-border/80 bg-bg-card/40 text-center ${className}`}
    >
      <div className="w-14 h-14 rounded-full bg-bg-secondary border border-border flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-medium text-text-primary mb-1.5">{title}</h3>
      <p className="text-sm text-text-secondary max-w-sm mb-6 leading-relaxed">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors shadow-sm focus:ring-2 focus:ring-accent"
        >
          {action.icon}
          <span>{action.label}</span>
        </button>
      )}
    </div>
  );
};
