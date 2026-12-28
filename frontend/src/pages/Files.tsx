import React, { useState, useEffect, useMemo } from "react";
import {
  FileCode,
  Search,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  MessageSquare,
  Bug,
  Lightbulb,
  SearchCode,
  GitFork,
  FileText,
} from "lucide-react";
import { useFileStore } from "../store/fileStore";
import { useChatStore } from "../store/chatStore";
import { useRepositoryStore } from "../store/repositoryStore";
import { useNavigate } from "react-router-dom";
import { MOCK_FILES } from "../mock/repository";
import { CodeHighlighter } from "../components/code/CodeHighlighter";
import { useToastStore } from "../components/ui/Toast";

export const Files: React.FC = () => {
  const {
    fileTree,
    setFileTree,
    activeFile,
    setActiveFile,
    selectedRange,
    setSelectedRange,
    fileSearchTerm,
    setFileSearchTerm,
  } = useFileStore();

  const { setQueuedPrompt } = useChatStore();
  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const [copied, setCopied] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [selectionMenuPos, setSelectionMenuPos] = useState<{ x: number; y: number } | null>(null);

  // Initialize file tree if empty
  useEffect(() => {
    if (fileTree.length === 0) {
      setFileTree(MOCK_FILES);
    }
    if (!activeFile && MOCK_FILES.length > 0) {
      setActiveFile(MOCK_FILES[0]);
    }
  }, [fileTree.length, activeFile, setFileTree, setActiveFile]);

  // Filtered files based on search
  const filteredFiles = useMemo(() => {
    if (!fileSearchTerm.trim()) return fileTree;
    return fileTree.filter(
      (f) =>
        f.path.toLowerCase().includes(fileSearchTerm.toLowerCase()) ||
        f.name.toLowerCase().includes(fileSearchTerm.toLowerCase())
    );
  }, [fileTree, fileSearchTerm]);

  const handleCopyCode = () => {
    if (!activeFile?.content) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    addToast({ type: "success", message: `Copied ${activeFile.name} to clipboard` });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTextSelection = (text: string) => {
    if (text.trim().length > 3) {
      setSelectedText(text);
      // Position menu near cursor
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const rect = selection.getRangeAt(0).getBoundingClientRect();
        setSelectionMenuPos({
          x: Math.min(window.innerWidth - 240, Math.max(20, rect.left)),
          y: Math.max(10, rect.top - 45),
        });
      }
    } else {
      setSelectionMenuPos(null);
    }
  };

  const executeAskAiAction = (actionLabel: string) => {
    setSelectionMenuPos(null);
    const snippet = selectedText.slice(0, 300);
    const prompt = `${actionLabel} for the following code snippet from \`${activeFile?.path}\`:\n\n\`\`\`python\n${snippet}\n\`\`\``;
    setQueuedPrompt(prompt);
    if (currentRepo) {
      navigate(`/repository/${currentRepo.id}/chat`);
    }
  };

  const askAiOptions = [
    { label: "Explain this code", icon: <MessageSquare className="w-3.5 h-3.5 text-accent" /> },
    { label: "Find bugs", icon: <Bug className="w-3.5 h-3.5 text-error" /> },
    { label: "Improve this code", icon: <Lightbulb className="w-3.5 h-3.5 text-yellow-400" /> },
    { label: "Find usages", icon: <SearchCode className="w-3.5 h-3.5 text-blue-400" /> },
    { label: "Find dependencies", icon: <GitFork className="w-3.5 h-3.5 text-purple-400" /> },
    { label: "Generate documentation", icon: <FileText className="w-3.5 h-3.5 text-green-400" /> },
  ];

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-bg-primary">
      {/* Left Pane: VS Code Style File Tree */}
      <div className="w-64 sm:w-72 border-r border-border bg-bg-card/70 flex flex-col shrink-0 select-none">
        {/* Search Input */}
        <div className="p-3 border-b border-border">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={fileSearchTerm}
              onChange={(e) => setFileSearchTerm(e.target.value)}
              placeholder="Filter files..."
              className="w-full pl-8 pr-3 py-1.5 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary placeholder-text-muted outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Tree List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 font-mono text-xs">
          <div className="px-2 py-1 text-[10px] uppercase font-mono tracking-wider text-text-muted">
            Workspace Files ({filteredFiles.length})
          </div>

          {filteredFiles.map((file) => {
            const isSelected = activeFile?.path === file.path;
            return (
              <button
                key={file.path}
                onClick={() => {
                  setActiveFile(file);
                  setSelectedRange(null);
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-left transition-colors ${
                  isSelected
                    ? "bg-accent/20 text-text-primary font-medium border border-accent/30"
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                }`}
              >
                <FileCode
                  className={`w-3.5 h-3.5 shrink-0 ${
                    file.path.endsWith(".py")
                      ? "text-blue-400"
                      : file.path.endsWith(".md")
                      ? "text-purple-400"
                      : "text-text-muted"
                  }`}
                />
                <span className="truncate flex-1">{file.path}</span>
                {file.chunksCount && (
                  <span className="text-[10px] text-text-muted font-sans shrink-0">
                    {file.chunksCount} chunks
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Pane: Code Viewer */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {activeFile ? (
          <>
            {/* File Viewer Breadcrumbs & Actions Header */}
            <div className="h-10 px-4 border-b border-border bg-bg-card flex items-center justify-between shrink-0 select-none">
              <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
                <span className="text-text-muted">{currentRepo?.name || "repo"}</span>
                <span className="text-text-muted">/</span>
                <span className="font-semibold text-text-primary truncate">
                  {activeFile.path}
                </span>
                {selectedRange && (
                  <span className="text-[11px] text-accent bg-accent/15 px-1.5 py-0.5 rounded border border-accent/30">
                    L{selectedRange.startLine}–L{selectedRange.endLine}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-bg-secondary hover:bg-bg-secondary/80 text-text-secondary hover:text-text-primary border border-border text-xs transition-colors"
                  title="Copy file content"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Copy</span>
                </button>

                {currentRepo && (
                  <a
                    href={`${currentRepo.url}/blob/main/${activeFile.path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
                    title="Open on GitHub"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Code Highlighter View */}
            <div className="flex-1 overflow-y-auto p-4 relative">
              <CodeHighlighter
                code={activeFile.content || "// File content empty"}
                language={activeFile.language || "python"}
                highlightStartLine={selectedRange?.startLine}
                highlightEndLine={selectedRange?.endLine}
                showLineNumbers={true}
                onTextSelect={handleTextSelection}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-text-muted">
            Select a file to inspect its code.
          </div>
        )}
      </div>

      {/* Floating "Ask AI" Context Menu on Selection */}
      {selectionMenuPos && (
        <div
          className="fixed z-50 bg-bg-card border border-border rounded-md shadow-panel p-1 flex items-center gap-1 text-xs animate-in fade-in duration-100"
          style={{ left: `${selectionMenuPos.x}px`, top: `${selectionMenuPos.y}px` }}
        >
          <div className="flex items-center gap-1 px-2 py-1 text-text-secondary font-mono text-[11px] border-r border-border">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Ask AI</span>
          </div>

          <div className="flex items-center gap-0.5">
            {askAiOptions.map((opt, i) => (
              <button
                key={i}
                onClick={() => executeAskAiAction(opt.label)}
                className="flex items-center gap-1 px-2 py-1 rounded hover:bg-bg-secondary text-text-secondary hover:text-text-primary text-[11px] transition-colors"
                title={opt.label}
              >
                {opt.icon}
                <span className="hidden md:inline">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
