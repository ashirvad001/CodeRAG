import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  FileCode,
  Check,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Sparkles,
  User,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import type { ChatMessage } from "../../types/chat";
import { useChatStore } from "../../store/chatStore";
import { useUiStore } from "../../store/uiStore";
import { useToastStore } from "../ui/Toast";
import { RAGProcessStrip } from "./RAGProcessStrip";
import { CodeHighlighter } from "../code/CodeHighlighter";

interface ChatMessageItemProps {
  message: ChatMessage;
  onRegenerate?: () => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ message, onRegenerate }) => {
  const { openSourceInspector } = useChatStore();
  const { isAdvancedMode } = useUiStore();
  const addToast = useToastStore((s) => s.addToast);

  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const isUser = message.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    addToast({ type: "success", message: "Answer copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCitationClick = (filePath: string, lineRange?: string) => {
    // Check if matching source exists in message
    const matched = message.sources?.find((s) =>
      s.filePath.toLowerCase().includes(filePath.toLowerCase())
    );
    if (matched) {
      openSourceInspector(matched);
      return;
    }
    // Otherwise open a synthesized source reference
    openSourceInspector({
      filePath,
      symbol: filePath,
      startLine: lineRange ? parseInt(lineRange.split("-")[0]) : 1,
      endLine: lineRange ? parseInt(lineRange.split("-")[1]) : 50,
    });
  };

  return (
    <div
      className={`py-5 px-4 sm:px-6 transition-colors ${
        isUser ? "bg-bg-secondary/30" : "bg-bg-card/40 border-y border-border/40"
      }`}
    >
      <div className="max-w-3xl mx-auto flex gap-4">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isUser ? (
            <div className="w-8 h-8 rounded-lg bg-bg-secondary border border-border flex items-center justify-center text-text-secondary">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/40 flex items-center justify-center text-accent shadow-glow-accent">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-text-primary">
                {isUser ? "You" : "CodeRAG Assistant"}
              </span>
              <span className="text-[11px] font-mono text-text-muted">
                {message.timestamp}
              </span>
            </div>

            {!isUser && !message.isStreaming && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-colors"
                  title="Copy answer"
                  aria-label="Copy answer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setFeedback(feedback === "up" ? null : "up")}
                  className={`p-1 rounded transition-colors ${
                    feedback === "up"
                      ? "text-success bg-success/15"
                      : "text-text-muted hover:text-text-primary hover:bg-bg-secondary"
                  }`}
                  title="Good answer"
                  aria-label="Helpful answer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFeedback(feedback === "down" ? null : "down")}
                  className={`p-1 rounded transition-colors ${
                    feedback === "down"
                      ? "text-error bg-error/15"
                      : "text-text-muted hover:text-text-primary hover:bg-bg-secondary"
                  }`}
                  title="Needs improvement"
                  aria-label="Unhelpful answer"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
                {onRegenerate && (
                  <button
                    onClick={onRegenerate}
                    className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-colors"
                    title="Regenerate response"
                    aria-label="Regenerate response"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Render Markdown Content */}
          <div className="prose prose-invert max-w-none text-sm leading-relaxed text-text-primary">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="text-text-secondary">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
                code: ({ className, children, ...props }: any) => {
                  const match = /language-(\w+)/.exec(className || "");
                  const isInline = !match && !String(children).includes("\n");
                  const content = String(children).replace(/\n$/, "");

                  if (isInline) {
                    // Check if code text is a repository file or symbol reference
                    const isRef =
                      content.includes(".py") ||
                      content.includes(".md") ||
                      content.includes("predict_") ||
                      content.includes("Pipeline");

                    return (
                      <code
                        onClick={() => {
                          if (isRef) {
                            handleCitationClick(content.split(":")[0]);
                          }
                        }}
                        className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                          isRef
                            ? "bg-accent/15 text-indigo-300 border border-accent/30 cursor-pointer hover:bg-accent/25 transition-colors"
                            : "bg-bg-secondary text-text-primary border border-border"
                        }`}
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }

                  return (
                    <div className="my-3">
                      <CodeHighlighter
                        code={content}
                        language={match ? match[1] : "python"}
                        showLineNumbers={true}
                      />
                    </div>
                  );
                },
                a: ({ children }) => {
                  const text = String(children);
                  // Render citation links as clickable chips
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        const parts = text.replaceAll("[", "").replaceAll("]", "").replaceAll("`", "").split(":");
                        handleCitationClick(parts[0], parts[1]);
                      }}
                      className="inline-flex items-center gap-1 font-mono text-xs px-1.5 py-0.5 rounded bg-accent/15 text-indigo-300 border border-accent/30 hover:bg-accent/25 transition-colors cursor-pointer"
                    >
                      <FileCode className="w-3 h-3 text-accent" />
                      <span>{text}</span>
                    </button>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>

            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-accent animate-pulse" />
            )}
          </div>

          {/* RAG Process Strip (In Advanced mode or collapsible) */}
          {!isUser && !message.isStreaming && (
            <RAGProcessStrip
              stages={message.ragStages}
              timing={message.timing}
              defaultExpanded={isAdvancedMode}
            />
          )}

          {/* Sources Section */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border/60">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-accent" />
                  Sources ({message.sources.length})
                </span>
                <span className="text-[11px] text-text-muted">Click to inspect code</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {message.sources.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => openSourceInspector(src)}
                    className="flex items-start justify-between p-2.5 rounded-md bg-bg-secondary/60 hover:bg-bg-secondary border border-border text-left transition-all group"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-text-primary group-hover:text-accent truncate transition-colors">
                        <span className="text-accent text-[11px]">[{idx + 1}]</span>
                        <span className="truncate">{src.filePath}</span>
                      </div>
                      {src.symbol && (
                        <p className="text-[11px] font-mono text-text-muted truncate mt-0.5">
                          {src.symbol}
                        </p>
                      )}
                      {src.startLine && src.endLine && (
                        <p className="text-[10px] font-mono text-text-secondary mt-0.5">
                          Lines {src.startLine}–{src.endLine}
                        </p>
                      )}
                    </div>
                    {src.score && (
                      <span className="text-[11px] font-mono text-success font-medium shrink-0">
                        {Math.round(src.score * 100)}% match
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Confidence Indicator */}
          {!isUser && message.confidence && (
            <div className="mt-3 flex items-center gap-2 text-xs font-mono">
              {message.confidence.level === "high" ? (
                <div className="flex items-center gap-1.5 text-success">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    High confidence — Supported by {message.confidence.supporting_sources_count} repository sources.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-warning">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    Low confidence — Repository context does not fully support all assertions.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
