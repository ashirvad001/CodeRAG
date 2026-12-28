import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Square,
  Trash2,
  Sparkles,
  ArrowDown,
} from "lucide-react";
import { useChatStore } from "../store/chatStore";
import { useRepositoryStore } from "../store/repositoryStore";
import { api } from "../services/api";
import { ChatMessageItem } from "../components/chat/ChatMessageItem";
import { SuggestedQuestions } from "../components/chat/SuggestedQuestions";
import { DEMO_REPOSITORY } from "../mock/repository";
import { INITIAL_MOCK_MESSAGES } from "../mock/chat";
import { Badge } from "../components/ui/Badge";
import type { ChatMessage } from "../types/chat";

export const Assistant: React.FC = () => {
  const {
    messages,
    addMessage,
    updateMessage,
    appendToLastMessage,
    setMessages,
    isGenerating,
    setIsGenerating,
    clearChat,
    queuedPrompt,
    setQueuedPrompt,
  } = useChatStore();

  const currentRepo = useRepositoryStore((s) => s.currentRepo) || DEMO_REPOSITORY;
  const [input, setInput] = useState("");
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load initial demo messages if empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages(INITIAL_MOCK_MESSAGES);
    }
  }, [messages.length, setMessages]);

  // Handle queued prompt from other views (e.g. file explorer Ask AI)
  useEffect(() => {
    if (queuedPrompt) {
      setInput(queuedPrompt);
      setQueuedPrompt(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [queuedPrompt, setQueuedPrompt]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 150);
  };

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  const handleSendMessage = async (queryText: string = input) => {
    const trimmed = queryText.trim();
    if (!trimmed || isGenerating) return;

    setInput("");
    const userMsgId = `msg-user-${Date.now()}`;
    const assistantMsgId = `msg-assistant-${Date.now()}`;

    // Add user message
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      timestamp: "Just now",
    };
    addMessage(userMessage);

    // Add empty placeholder assistant message for streaming
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: "Just now",
      isStreaming: true,
    };
    addMessage(assistantPlaceholder);
    setIsGenerating(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await api.askRepository({
        repositoryId: currentRepo.id,
        query: trimmed,
        onToken: (token) => {
          appendToLastMessage(token);
        },
        signal: abortController.signal,
      });

      // Complete message with citations, confidence, timing, and ragStages
      updateMessage(assistantMsgId, {
        content: response.answer,
        isStreaming: false,
        sources: response.sources,
        confidence: response.confidence,
        timing: response.timing,
        ragStages: [
          { name: "Query Analysis", status: "completed", detail: "Parsed target concepts" },
          { name: "Semantic Search", status: "completed", detail: "Indexed via all-MiniLM-L6-v2" },
          { name: "Structural Search", status: "completed", detail: "AST graph relationships" },
          { name: "RRF Fusion", status: "completed", detail: "Candidate rank fusion" },
          { name: "Code Reranking", status: "completed", detail: "Top 8 chunks retained" },
          { name: "Groq LLM Generation", status: "completed", detail: `${currentRepo.llmModel} stream` },
          { name: "Grounding Validation", status: "completed", detail: "Verified repository claims" },
        ],
      });
    } catch (err: any) {
      if (err.name === "AbortError") {
        updateMessage(assistantMsgId, {
          isStreaming: false,
        });
        appendToLastMessage("\n\n*(Generation stopped by user)*");
      } else {
        updateMessage(assistantMsgId, {
          isStreaming: false,
          content: `Sorry, an error occurred while generating a repository-grounded response: ${err.message}`,
        });
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-bg-primary">
      {/* Chat Header */}
      <div className="h-12 px-4 sm:px-6 border-b border-border bg-bg-card/50 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-accent" />
          <h2 className="text-sm font-semibold text-text-primary">AI Assistant</h2>
          <Badge variant="accent" size="sm" className="hidden sm:inline-flex">
            Context: 8 chunks
          </Badge>
          <span className="text-[11px] font-mono text-text-muted hidden md:inline">
            • {currentRepo.llmModel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-colors"
            title="Clear conversation"
            aria-label="Clear conversation history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto divide-y divide-border/20"
      >
        {messages.length === 0 ? (
          <SuggestedQuestions onSelect={(q) => handleSendMessage(q)} />
        ) : (
          messages.map((msg) => (
            <ChatMessageItem
              key={msg.id}
              message={msg}
              onRegenerate={
                msg.role === "assistant" && !isGenerating
                  ? () => handleSendMessage(messages[messages.indexOf(msg) - 1]?.content)
                  : undefined
              }
            />
          ))
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-24 right-8 p-2 rounded-full bg-accent text-white shadow-lg hover:bg-accent-hover transition-all z-20"
          aria-label="Scroll to bottom"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}

      {/* Sticky Chat Input Box */}
      <div className="p-3 sm:p-4 border-t border-border bg-bg-card/90 backdrop-blur shrink-0">
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="relative flex items-end rounded-card border border-border bg-bg-secondary/80 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent transition-all"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask about ${currentRepo.name}... (e.g. explain prediction workflow)`}
              className="w-full pl-4 pr-24 py-3 bg-transparent text-sm text-text-primary placeholder-text-muted resize-none max-h-32 outline-none font-sans"
              style={{ minHeight: "44px" }}
              aria-label="Ask about this repository"
            />

            <div className="absolute right-2.5 bottom-2 flex items-center gap-1.5">
              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-error text-white text-xs font-medium hover:bg-red-600 transition-colors shadow-sm"
                  aria-label="Stop generation"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="p-2 rounded-md bg-accent text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-accent-hover transition-colors shadow-sm"
                  title="Send message (Enter)"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-text-muted">
            <span>
              Press <kbd className="font-mono bg-bg-secondary px-1 py-0.5 rounded border border-border">Enter</kbd> to send,{" "}
              <kbd className="font-mono bg-bg-secondary px-1 py-0.5 rounded border border-border">Shift+Enter</kbd> for newline
            </span>
            <span className="font-mono hidden sm:inline">GroundingValidator enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
};
