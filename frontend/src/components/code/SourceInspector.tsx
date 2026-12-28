import React from "react";
import { X, ExternalLink, FileCode, MessageSquarePlus } from "lucide-react";
import { useChatStore } from "../../store/chatStore";
import { useFileStore } from "../../store/fileStore";
import { MOCK_FILES } from "../../mock/repository";
import { CodeHighlighter } from "./CodeHighlighter";
import { Badge } from "../ui/Badge";
import { useNavigate } from "react-router-dom";
import { useRepositoryStore } from "../../store/repositoryStore";

export const SourceInspector: React.FC = () => {
  const { activeCitation, isSourceInspectorOpen, closeSourceInspector, setQueuedPrompt } =
    useChatStore();
  const { setActiveFile, setSelectedRange } = useFileStore();
  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const navigate = useNavigate();

  if (!isSourceInspectorOpen || !activeCitation) return null;

  // Locate the full file content from mock files or use the snippet
  const targetFile = MOCK_FILES.find((f) => f.path === activeCitation.filePath);
  const fullCode = targetFile?.content || activeCitation.snippet || "// Source code snippet unavailable";

  const handleOpenInExplorer = () => {
    if (targetFile) {
      setActiveFile(targetFile);
      if (activeCitation.startLine && activeCitation.endLine) {
        setSelectedRange({
          startLine: activeCitation.startLine,
          endLine: activeCitation.endLine,
        });
      }
      if (currentRepo) {
        navigate(`/repository/${currentRepo.id}/files`);
      }
    }
  };

  const handleAskAboutSnippet = () => {
    const prompt = `Explain the implementation of \`${activeCitation.symbol || activeCitation.filePath}\` in \`${activeCitation.filePath}\` (lines ${activeCitation.startLine ?? 1}-${activeCitation.endLine ?? 50}).`;
    setQueuedPrompt(prompt);
    if (currentRepo) {
      navigate(`/repository/${currentRepo.id}/chat`);
    }
  };

  return (
    <div
      className="fixed inset-y-0 right-0 z-40 w-full sm:w-[540px] lg:w-[620px] bg-bg-card border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
      role="dialog"
      aria-label="Source Inspector"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-bg-secondary/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded bg-accent-muted text-accent">
            <FileCode className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-text-primary truncate">
                {activeCitation.filePath}
              </span>
              {activeCitation.symbolType && (
                <Badge variant="accent" size="sm">
                  {activeCitation.symbolType}
                </Badge>
              )}
            </div>
            {activeCitation.symbol && (
              <p className="text-[11px] text-text-secondary font-mono truncate">
                {activeCitation.symbol}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {activeCitation.github && (
            <a
              href={activeCitation.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
              title="Open in GitHub"
              aria-label="Open in GitHub"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={closeSourceInspector}
            className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
            title="Close inspector"
            aria-label="Close inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metadata Bar */}
      <div className="flex items-center justify-between px-5 py-2 bg-bg-primary/50 border-b border-border/60 text-xs font-mono text-text-secondary">
        <div className="flex items-center gap-3">
          <span>
            Lines: <strong className="text-text-primary">{activeCitation.startLine ?? 1}–{activeCitation.endLine ?? 50}</strong>
          </span>
          {activeCitation.score && (
            <span>
              Match: <strong className="text-success">{Math.round(activeCitation.score * 100)}%</strong>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleAskAboutSnippet}
            className="inline-flex items-center gap-1.5 text-[11px] text-accent hover:text-accent-hover font-sans transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Ask AI</span>
          </button>
          <span className="text-border">|</span>
          <button
            onClick={handleOpenInExplorer}
            className="text-[11px] text-text-secondary hover:text-text-primary font-sans transition-colors"
          >
            Open in Files
          </button>
        </div>
      </div>

      {/* Source Code Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <CodeHighlighter
          code={fullCode}
          language={activeCitation.filePath.endsWith(".py") ? "python" : "markdown"}
          startLine={1}
          highlightStartLine={activeCitation.startLine}
          highlightEndLine={activeCitation.endLine}
          showLineNumbers={true}
        />
      </div>
    </div>
  );
};
