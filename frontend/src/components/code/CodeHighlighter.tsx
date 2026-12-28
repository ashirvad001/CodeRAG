import React, { useEffect, useState, useMemo } from "react";
import { codeToHtml } from "shiki";
import { Check, Copy } from "lucide-react";
import { useToastStore } from "../ui/Toast";

interface CodeHighlighterProps {
  code: string;
  language?: string;
  startLine?: number;
  highlightStartLine?: number;
  highlightEndLine?: number;
  showLineNumbers?: boolean;
  className?: string;
  onTextSelect?: (selectedText: string) => void;
}

export const CodeHighlighter: React.FC<CodeHighlighterProps> = ({
  code,
  language = "python",
  startLine = 1,
  highlightStartLine,
  highlightEndLine,
  showLineNumbers = true,
  className = "",
  onTextSelect,
}) => {
  const [copied, setCopied] = useState(false);
  const [highlightedHtml, setHighlightedHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const addToast = useToastStore((s) => s.addToast);

  const normalizedLang = useMemo(() => {
    const l = (language || "").toLowerCase().trim();
    if (l === "py") return "python";
    if (l === "js") return "javascript";
    if (l === "ts") return "typescript";
    if (l === "yml") return "yaml";
    if (l === "md") return "markdown";
    if (l === "sh") return "bash";
    if (l === "text" || l === "txt") return "plaintext";
    return l || "python";
  }, [language]);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    async function highlight() {
      try {
        const html = await codeToHtml(code, {
          lang: normalizedLang,
          theme: "github-dark",
        });
        if (!isCancelled) {
          setHighlightedHtml(html);
          setIsLoading(false);
        }
      } catch {
        // Fallback to plaintext if language is unknown
        try {
          const html = await codeToHtml(code, {
            lang: "plaintext",
            theme: "github-dark",
          });
          if (!isCancelled) {
            setHighlightedHtml(html);
            setIsLoading(false);
          }
        } catch {
          if (!isCancelled) {
            setHighlightedHtml(`<pre><code>${escapeHtml(code)}</code></pre>`);
            setIsLoading(false);
          }
        }
      }
    }

    highlight();
    return () => {
      isCancelled = true;
    };
  }, [code, normalizedLang]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    addToast({ type: "success", message: "Code copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMouseUp = () => {
    if (!onTextSelect) return;
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      onTextSelect(selection.toString());
    }
  };

  const lines = useMemo(() => code.split("\n"), [code]);

  return (
    <div className={`relative group font-mono text-xs bg-[#0d1117] rounded-md border border-border overflow-hidden ${className}`}>
      {/* Top Header Actions */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          className="p-1.5 rounded bg-bg-card/90 hover:bg-bg-secondary text-text-secondary hover:text-text-primary border border-border shadow-sm transition-colors"
          title="Copy code"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="overflow-x-auto" onMouseUp={handleMouseUp}>
        <div className="flex min-w-full">
          {/* Line Numbers */}
          {showLineNumbers && (
            <div className="select-none py-3 px-3 text-right bg-[#090d13] border-r border-border/40 text-text-muted font-mono leading-5 text-[11px] shrink-0">
              {lines.map((_, i) => {
                const lineNum = startLine + i;
                const isHighlighted =
                  highlightStartLine !== undefined &&
                  highlightEndLine !== undefined &&
                  lineNum >= highlightStartLine &&
                  lineNum <= highlightEndLine;
                return (
                  <div
                    key={i}
                    className={`${
                      isHighlighted ? "text-accent font-semibold" : ""
                    }`}
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>
          )}

          {/* Highlighted Code */}
          <div className="p-3 flex-1 overflow-visible">
            {isLoading ? (
              <pre className="text-text-secondary leading-5 whitespace-pre font-mono">
                {code}
              </pre>
            ) : (
              <div
                className="shiki-container leading-5 text-[12px] [&_pre]:!bg-transparent [&_pre]:!p-0 [&_code]:!font-mono"
                dangerouslySetInnerHTML={{ __html: highlightedHtml }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
