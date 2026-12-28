import React, { useState, useEffect, useRef } from "react";
import { Search, FileCode, Code, Layers, FileText, CornerDownLeft } from "lucide-react";
import { useUiStore } from "../../store/uiStore";
import { useChatStore } from "../../store/chatStore";
import { useRepositoryStore } from "../../store/repositoryStore";
import { api } from "../../services/api";

interface SearchResult {
  symbol: string;
  filePath: string;
  startLine?: number;
  endLine?: number;
  type: string;
}

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUiStore();
  const { openSourceInspector } = useChatStore();
  const currentRepo = useRepositoryStore((s) => s.currentRepo);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keydown listener for Cmd/Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === "Escape" && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      loadInitialResults();
    }
  }, [isCommandPaletteOpen]);

  // Debounced search
  useEffect(() => {
    if (!isCommandPaletteOpen) return;
    const timer = setTimeout(async () => {
      if (!currentRepo) return;
      if (!query.trim()) {
        loadInitialResults();
        return;
      }
      const data = await api.searchRepository(currentRepo.id, query);
      setResults(data);
      setSelectedIndex(0);
    }, 120);

    return () => clearTimeout(timer);
  }, [query, isCommandPaletteOpen, currentRepo]);

  const loadInitialResults = async () => {
    if (!currentRepo) return;
    const initial = await api.searchRepository(currentRepo.id, "");
    setResults(initial.slice(0, 8));
  };

  const handleSelectResult = (item: SearchResult) => {
    setCommandPaletteOpen(false);
    openSourceInspector({
      filePath: item.filePath,
      symbol: item.symbol,
      symbolType: item.type,
      startLine: item.startLine,
      endLine: item.endLine,
    });
  };

  const handleKeyDownInList = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      e.preventDefault();
      handleSelectResult(results[selectedIndex]);
    }
  };

  if (!isCommandPaletteOpen) return null;

  const getItemIcon = (type: string) => {
    switch (type) {
      case "class":
        return <Layers className="w-4 h-4 text-purple-400" />;
      case "function":
      case "method":
        return <Code className="w-4 h-4 text-accent" />;
      case "file":
        return <FileCode className="w-4 h-4 text-green-400" />;
      default:
        return <FileText className="w-4 h-4 text-text-muted" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setCommandPaletteOpen(false)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl bg-bg-card border border-border rounded-card shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDownInList}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border bg-bg-secondary/50">
          <Search className="w-5 h-5 text-text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search code symbols, functions, classes, and files..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted outline-none"
            aria-label="Search query"
          />
          <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg-primary text-text-muted border border-border">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-border/20">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              No matching symbols or files found for &quot;{query}&quot;
            </div>
          ) : (
            results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={`${item.filePath}-${item.symbol}-${index}`}
                  onClick={() => handleSelectResult(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-colors ${
                    isSelected ? "bg-accent/15 border border-accent/30 text-text-primary" : "hover:bg-bg-secondary text-text-secondary"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1 rounded bg-bg-primary/80 border border-border">
                      {getItemIcon(item.type)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-text-primary truncate">
                          {item.symbol}
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-bg-secondary text-text-muted border border-border">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-text-muted truncate">
                        {item.filePath} {item.startLine && `(L${item.startLine}-${item.endLine})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-text-muted">
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[11px] text-accent font-sans">
                        <span>Inspect</span>
                        <CornerDownLeft className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-bg-primary/50 text-[11px] font-mono text-text-muted">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>CodeRAG Index Search</span>
        </div>
      </div>
    </div>
  );
};
