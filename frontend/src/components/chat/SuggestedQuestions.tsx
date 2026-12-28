import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { SUGGESTED_QUESTIONS } from "../../mock/chat";

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({ onSelect }) => {
  return (
    <div className="max-w-2xl mx-auto py-10 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center text-accent mx-auto mb-4 shadow-glow-accent">
        <Sparkles className="w-6 h-6" />
      </div>

      <h2 className="text-xl font-bold text-text-primary mb-2">
        Ask anything about this repository
      </h2>
      <p className="text-xs sm:text-sm text-text-secondary mb-8 max-w-md mx-auto leading-relaxed">
        CodeRAG combines AST-aware structural parsing, dense vector embeddings, and RRF fusion to deliver grounded answers with citations.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
        {SUGGESTED_QUESTIONS.map((question, i) => (
          <button
            key={i}
            onClick={() => onSelect(question)}
            className="flex items-center justify-between p-3 rounded-md bg-bg-card hover:bg-bg-secondary border border-border hover:border-border-highlight text-xs text-text-secondary hover:text-text-primary font-mono transition-all group shadow-sm"
          >
            <span className="truncate pr-2">{question}</span>
            <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};
