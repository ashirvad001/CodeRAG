import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  FileSearch,
  Network,
  ShieldCheck,
  Quote,
  Zap,
  Sparkles,
} from "lucide-react";
import { api } from "../services/api";
import { useRepositoryStore } from "../store/repositoryStore";
import { ProcessingPipeline } from "../components/repository/ProcessingPipeline";
import type { ProcessingStep } from "../types/repository";
import { INITIAL_PROCESSING_STEPS, DEMO_REPOSITORY } from "../mock/repository";
import { useToastStore } from "../components/ui/Toast";
import { GithubIcon } from "../components/ui/Icons";

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { currentRepo, setCurrentRepo, setIsIndexing } = useRepositoryStore();
  const addToast = useToastStore((s) => s.addToast);

  const [url, setUrl] = useState("https://github.com/pvats2006/Image-Classification-ML");
  const [localSteps, setLocalSteps] = useState<ProcessingStep[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStartAnalysis = async (targetUrl: string = url) => {
    if (!targetUrl.trim()) return;
    setErrorMsg(null);
    setIsProcessing(true);
    setIsIndexing(true);

    // Initialize all steps as pending
    const initial = INITIAL_PROCESSING_STEPS.map((s, i) => ({
      ...s,
      status: (i === 0 ? "running" : "pending") as any,
      progress: i === 0 ? 30 : 0,
    }));
    setLocalSteps(initial);

    try {
      // Stream step progression
      for (let i = 0; i < initial.length; i++) {
        // Mark as running
        setLocalSteps((prev) =>
          prev.map((step, idx) =>
            idx === i ? { ...step, status: "running", progress: 65 } : step
          )
        );
        await new Promise((r) => setTimeout(r, 220));

        // Mark as completed
        setLocalSteps((prev) =>
          prev.map((step, idx) =>
            idx === i ? { ...step, status: "completed", progress: 100 } : step
          )
        );
      }

      const repo = await api.connectRepository(targetUrl);
      setCurrentRepo(repo);
      setIsIndexing(false);
      addToast({ type: "success", message: `Repository ${repo.name} successfully indexed!` });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to analyze repository");
      setIsIndexing(false);
    }
  };

  const handleCompleteAndNavigate = () => {
    if (currentRepo) {
      navigate(`/repository/${currentRepo.id}/chat`);
    } else {
      setCurrentRepo(DEMO_REPOSITORY);
      navigate(`/repository/${DEMO_REPOSITORY.id}/chat`);
    }
  };

  const featureCards = [
    {
      icon: <Code2 className="w-5 h-5 text-accent" />,
      title: "Structure-Aware Code Understanding",
      description: "Python AST chunking at class, method, and function boundaries, preserving complete syntactic contexts.",
    },
    {
      icon: <FileSearch className="w-5 h-5 text-purple-400" />,
      title: "Semantic + Structural Retrieval",
      description: "FAISS vector embeddings fused with AST relationship graph results via Reciprocal Rank Fusion (RRF).",
    },
    {
      icon: <Network className="w-5 h-5 text-blue-400" />,
      title: "Code Relationship Graph",
      description: "Interactively inspect CALLS, IMPORTS, USES, CONTAINS, and DEPENDS_ON relationship topologies.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-success" />,
      title: "Repository-Grounded Answers",
      description: "Automated GroundingValidator detects unsupported assertions with automatic answer repair.",
    },
    {
      icon: <Quote className="w-5 h-5 text-amber-400" />,
      title: "Inline Source Citations",
      description: "Every answer links directly to verified source code line ranges with one-click Source Inspector view.",
    },
    {
      icon: <Zap className="w-5 h-5 text-yellow-400" />,
      title: "Fast AI Responses",
      description: "Groq Cloud inference delivering fast token-by-token streaming across 70B+ parameter code models.",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-12 md:py-16">
      <div className="max-w-4xl mx-auto">
        {isProcessing ? (
          <ProcessingPipeline
            steps={localSteps}
            repository={currentRepo || DEMO_REPOSITORY}
            onComplete={handleCompleteAndNavigate}
            onRetry={() => handleStartAnalysis(url)}
          />
        ) : (
          <>
            {/* Header Hero */}
            <div className="text-center space-y-4 mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-indigo-300 text-xs font-mono">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                <span>General-Purpose Code Repository RAG</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-text-primary">
                Understand any GitHub repository with AI.
              </h1>
              <p className="text-sm sm:text-base text-text-secondary max-w-2xl mx-auto leading-relaxed">
                Connect a repository and ask questions about its code, architecture, dependencies,
                workflows, and implementation details with grounded citations.
              </p>
            </div>

            {/* URL Input Box */}
            <div className="bg-bg-card border border-border rounded-card p-4 sm:p-5 shadow-panel mb-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleStartAnalysis();
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="flex-1 relative flex items-center">
                  <GithubIcon className="w-5 h-5 text-text-muted absolute left-3.5 pointer-events-none" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://github.com/owner/repository"
                    required
                    className="w-full pl-11 pr-4 py-3 bg-bg-secondary border border-border rounded-md text-sm font-mono text-text-primary placeholder-text-muted focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors shadow-sm focus:ring-2 focus:ring-accent shrink-0"
                >
                  <span>Analyze Repository</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-col sm:flex-row items-center justify-between mt-3 text-xs text-text-muted">
                <span>Supports public GitHub repositories with AST and section indexing.</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrl("https://github.com/pvats2006/Image-Classification-ML");
                    handleStartAnalysis("https://github.com/pvats2006/Image-Classification-ML");
                  }}
                  className="text-accent hover:text-accent-hover font-mono underline mt-2 sm:mt-0 transition-colors"
                >
                  Quick load demo: pvats2006/Image-Classification-ML
                </button>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-4 mb-8 rounded-md bg-error-muted/20 border border-error/30 text-error text-xs font-mono">
                {errorMsg}
              </div>
            )}

            {/* Six Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
              {featureCards.map((card, i) => (
                <div
                  key={i}
                  className="p-5 rounded-card bg-bg-card border border-border hover:border-border-highlight transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-bg-secondary flex items-center justify-center mb-3">
                    {card.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary mb-1">
                    {card.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
