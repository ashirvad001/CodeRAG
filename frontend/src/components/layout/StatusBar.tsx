import React from "react";
import { GitBranch, Database, Sparkles, Terminal } from "lucide-react";
import { useRepositoryStore } from "../../store/repositoryStore";
import { useSettingsStore } from "../../store/settingsStore";
import { useUiStore } from "../../store/uiStore";

export const StatusBar: React.FC = () => {
  const { currentRepo, currentBranch } = useRepositoryStore();
  const { llmModel } = useSettingsStore();
  const { isAdvancedMode, toggleShortcutsModal } = useUiStore();

  const displayModel = currentRepo?.llmModel || llmModel || "llama-3.3-70b-versatile";

  return (
    <footer className="h-6 border-t border-border bg-[#070a0e] px-3 flex items-center justify-between text-[11px] font-mono text-text-muted select-none z-20">
      <div className="flex items-center gap-4 overflow-x-auto">
        {/* Repo & Branch */}
        {currentRepo ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <GitBranch className="w-3 h-3 text-accent" />
              <span>{currentBranch}</span>
            </div>
            <span className="hidden sm:inline text-border-highlight">•</span>
            <div className="hidden sm:flex items-center gap-1.5 text-text-secondary">
              <span>{currentRepo.files} files</span>
              <span className="text-text-muted">({Object.keys(currentRepo.languages).length} languages)</span>
            </div>
          </div>
        ) : (
          <span>No repository selected</span>
        )}

        {/* Vector DB & Model (only in Advanced Mode) */}
        {isAdvancedMode && currentRepo && (
          <div className="hidden md:flex items-center gap-3 border-l border-border/60 pl-3">
            <div className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-text-muted" />
              <span>FAISS IndexFlatIP (384-d)</span>
            </div>
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Sparkles className="w-3 h-3 text-accent" />
              <span>{displayModel}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Advanced Mode Indicator */}
        {isAdvancedMode && (
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span>RAG Inspector Active</span>
          </span>
        )}

        {/* Keyboard shortcut hint */}
        <button
          onClick={toggleShortcutsModal}
          className="flex items-center gap-1 hover:text-text-primary transition-colors text-[10px]"
          title="Keyboard shortcuts"
        >
          <Terminal className="w-3 h-3" />
          <span className="hidden sm:inline">Shortcuts (⌘/)</span>
        </button>
      </div>
    </footer>
  );
};
