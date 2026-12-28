import React from "react";
import {
  Sparkles,
  Database,
  Palette,
  Key,
  ShieldCheck,
  RotateCcw,
  GitBranch,
} from "lucide-react";
import { useSettingsStore } from "../store/settingsStore";
import { useRepositoryStore } from "../store/repositoryStore";
import { useToastStore } from "../components/ui/Toast";
import { Badge } from "../components/ui/Badge";

export const Settings: React.FC = () => {
  const {
    autoRefresh,
    branch,
    llmProvider,
    llmModel,
    temperature,
    topK,
    candidateK,
    rerankingEnabled,
    groundingValidationEnabled,
    theme,
    updateSettings,
    resetSettings,
  } = useSettingsStore();

  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const addToast = useToastStore((s) => s.addToast);

  const handleReset = () => {
    resetSettings();
    addToast({ type: "info", message: "Settings restored to defaults" });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 max-w-4xl mx-auto bg-bg-primary">
      {/* Header */}
      <div className="flex items-center justify-between pb-5 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono text-text-primary">
            Settings & Pipeline Configuration
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Customize AI model inference, hybrid retrieval weights, theme preferences, and repository sync.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-bg-secondary hover:bg-bg-card-hover border border-border text-xs font-mono text-text-secondary hover:text-text-primary transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* 1. Repository Settings */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary border-b border-border/60 pb-2">
          <GitBranch className="w-4 h-4 text-accent" />
          <span>Repository Configuration</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              Active Repository
            </label>
            <input
              type="text"
              readOnly
              value={currentRepo?.url || "https://github.com/pvats2006/Image-Classification-ML"}
              className="w-full px-3 py-2 bg-bg-secondary/60 border border-border rounded text-xs font-mono text-text-primary outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              Tracked Branch
            </label>
            <input
              type="text"
              value={branch}
              onChange={(e) => updateSettings({ branch: e.target.value })}
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-md bg-bg-card border border-border">
          <div>
            <span className="text-xs font-semibold text-text-primary block">
              Auto-Refresh on Remote Push
            </span>
            <span className="text-[11px] text-text-muted">
              Automatically trigger incremental re-indexing when new commits are detected on the branch.
            </span>
          </div>
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => updateSettings({ autoRefresh: e.target.checked })}
            className="w-4 h-4 accent-accent cursor-pointer"
          />
        </div>
      </section>

      {/* 2. AI Model Settings */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary border-b border-border/60 pb-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>AI Inference Model</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              LLM Provider
            </label>
            <select
              value={llmProvider}
              onChange={(e) => updateSettings({ llmProvider: e.target.value as any })}
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary outline-none focus:border-accent"
            >
              <option value="groq">Groq Cloud (Fast LPUs)</option>
              <option value="openai">OpenAI Compatible</option>
              <option value="custom">Custom Endpoint</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              Model Identifier
            </label>
            <select
              value={llmModel}
              onChange={(e) => updateSettings({ llmModel: e.target.value })}
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary outline-none focus:border-accent"
            >
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Recommended)</option>
              <option value="openai/gpt-oss-20b">openai/gpt-oss-20b</option>
              <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-mono mb-1.5">
            <span className="text-text-secondary">Temperature ({temperature})</span>
            <span className="text-text-muted">Low values ensure strict code factualness</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={temperature}
            onChange={(e) => updateSettings({ temperature: parseFloat(e.target.value) })}
            className="w-full accent-accent cursor-pointer"
          />
        </div>
      </section>

      {/* 3. Retrieval & RAG Parameters */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary border-b border-border/60 pb-2">
          <Database className="w-4 h-4 text-accent" />
          <span>Retrieval & RAG Fusion Pipeline</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              Top-K Final Context ({topK} chunks)
            </label>
            <input
              type="number"
              min={2}
              max={20}
              value={topK}
              onChange={(e) => updateSettings({ topK: parseInt(e.target.value) || 8 })}
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-xs font-mono text-text-secondary block mb-1.5">
              Candidate Pool Size K ({candidateK} candidates)
            </label>
            <input
              type="number"
              min={10}
              max={100}
              value={candidateK}
              onChange={(e) => updateSettings({ candidateK: parseInt(e.target.value) || 30 })}
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded text-xs font-mono text-text-primary outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-md bg-bg-card border border-border">
            <div>
              <span className="text-xs font-semibold text-text-primary block">
                Code-Aware Reranking
              </span>
              <span className="text-[11px] text-text-muted">
                Reorder candidate chunks based on lexical symbol match density and import closeness.
              </span>
            </div>
            <input
              type="checkbox"
              checked={rerankingEnabled}
              onChange={(e) => updateSettings({ rerankingEnabled: e.target.checked })}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-md bg-bg-card border border-border">
            <div>
              <span className="text-xs font-semibold text-text-primary block">
                Grounded Answer Validation & Repair
              </span>
              <span className="text-[11px] text-text-muted">
                Run GroundingValidator to verify claims and trigger automatic answer repair if unsupported assertions exist.
              </span>
            </div>
            <input
              type="checkbox"
              checked={groundingValidationEnabled}
              onChange={(e) => updateSettings({ groundingValidationEnabled: e.target.checked })}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 4. Appearance Settings */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary border-b border-border/60 pb-2">
          <Palette className="w-4 h-4 text-purple-400" />
          <span>Appearance & Theme</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(["dark", "light", "system"] as const).map((t) => (
            <button
              key={t}
              onClick={() => updateSettings({ theme: t })}
              className={`p-3 rounded-md border text-center font-mono text-xs capitalize transition-all ${
                theme === t
                  ? "bg-accent/15 border-accent text-indigo-300 font-semibold shadow-glow-accent"
                  : "bg-bg-secondary border-border text-text-secondary hover:text-text-primary hover:bg-bg-card-hover"
              }`}
            >
              {t} Theme
            </button>
          ))}
        </div>
      </section>

      {/* 5. Security & Authentication */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary border-b border-border/60 pb-2">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>Security & API Key Status</span>
        </div>

        <div className="p-4 rounded-card bg-bg-card border border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Key className="w-4 h-4 text-text-muted" />
            <div>
              <span className="text-xs font-mono text-text-primary block">
                Inference API Key
              </span>
              <span className="text-[11px] font-mono text-text-muted">
                API Key •••••••••••••••• Connected
              </span>
            </div>
          </div>
          <Badge variant="success" size="sm">
            Authenticated
          </Badge>
        </div>
      </section>
    </div>
  );
};
