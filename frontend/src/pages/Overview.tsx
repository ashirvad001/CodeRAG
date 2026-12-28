import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  MessageSquare,
  FolderTree,
  Network,
  Sparkles,
  CheckCircle2,
  FileCode,
  Globe,
  Database,
  Sliders,
  Activity,
  Terminal,
  ArrowRight,
  Code2,
  Lightbulb,
  FileText,
  ChevronRight,
  Copy,
  Check,
  Layers,
  GitBranch,
} from "lucide-react";
import { useRepositoryStore } from "../store/repositoryStore";
import { useChatStore } from "../store/chatStore";
import { useFileStore } from "../store/fileStore";
import { DEMO_REPOSITORY, MOCK_FILES } from "../mock/repository";
import { Badge } from "../components/ui/Badge";

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const { currentRepo, setCurrentRepo } = useRepositoryStore();
  const { openSourceInspector } = useChatStore();
  const { setActiveFile } = useFileStore();
  const [copiedCmd, setCopiedCmd] = React.useState<string | null>(null);

  // If no repo in store, populate demo repository
  useEffect(() => {
    if (!currentRepo) {
      setCurrentRepo(DEMO_REPOSITORY);
    }
  }, [currentRepo, setCurrentRepo]);

  const repo = currentRepo || DEMO_REPOSITORY;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(text);
    setTimeout(() => setCopiedCmd(null), 1800);
  };

  const handleOpenSource = (filePath: string, symbol?: string) => {
    openSourceInspector({
      filePath,
      symbol,
      symbolType: "function",
    });
  };

  const handleNavigateToFile = (filePath: string) => {
    const file = MOCK_FILES.find((f) => f.path === filePath);
    if (file) {
      setActiveFile(file);
    }
    navigate(`/repository/${repo.id}/files`);
  };

  // Simple 5-step explanation of the repository
  const projectSteps = [
    {
      step: 1,
      title: "Get the Data",
      file: "src/components/data_ingestion.py",
      whatItDoes: "Takes the raw information from a data file, cleans it up, and splits it into training and testing sets so the computer can learn from it.",
      simpleNote: "Prepares raw dataset",
      icon: <Database className="w-5 h-5 text-blue-400" />,
      color: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    },
    {
      step: 2,
      title: "Clean & Format Numbers",
      file: "src/components/data_transformation.py",
      whatItDoes: "Fills in any missing data values and scales the numbers into standard ranges so all measurements are treated fairly by the algorithm.",
      simpleNote: "Makes data neat & uniform",
      icon: <Sliders className="w-5 h-5 text-emerald-400" />,
      color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    },
    {
      step: 3,
      title: "Train the AI Model",
      file: "src/components/model_trainer.py",
      whatItDoes: "Tests different machine learning formulas (like Random Forest) and saves the smartest, most accurate model to a file called model.pkl.",
      simpleNote: "Teaches the machine",
      icon: <Activity className="w-5 h-5 text-amber-400" />,
      color: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    },
    {
      step: 4,
      title: "Make Predictions",
      file: "src/pipeline/predict_pipeline.py",
      whatItDoes: "When you give it new measurements, it runs them through the saved model and immediately calculates the predicted result.",
      simpleNote: "Calculates answers",
      icon: <Sparkles className="w-5 h-5 text-purple-400" />,
      color: "border-purple-500/30 bg-purple-500/10 text-purple-400",
    },
    {
      step: 5,
      title: "Show on Website",
      file: "application.py",
      whatItDoes: "A friendly web page where anyone can type numbers into a simple form, click Predict, and see the outcome live in their browser.",
      simpleNote: "Web user interface",
      icon: <Globe className="w-5 h-5 text-indigo-400" />,
      color: "border-indigo-500/30 bg-indigo-500/10 text-indigo-400",
    },
  ];

  // Key important files explained in simple words
  const keyFiles = [
    {
      name: "application.py",
      path: "application.py",
      description: "The main website application. Run this to start the web page.",
      tag: "Main Website",
      tagVariant: "accent" as const,
      size: "2.4 KB",
    },
    {
      name: "predict_pipeline.py",
      path: "src/pipeline/predict_pipeline.py",
      description: "The prediction brain. Loads your trained model and gives answers.",
      tag: "AI Brain",
      tagVariant: "accent" as const,
      size: "3.1 KB",
    },
    {
      name: "data_ingestion.py",
      path: "src/components/data_ingestion.py",
      description: "Reads the raw dataset and splits it into training and testing parts.",
      tag: "Data Loader",
      tagVariant: "default" as const,
      size: "3.0 KB",
    },
    {
      name: "data_transformation.py",
      path: "src/components/data_transformation.py",
      description: "Cleans up values and scales numbers before training.",
      tag: "Data Cleaner",
      tagVariant: "default" as const,
      size: "3.8 KB",
    },
    {
      name: "model_trainer.py",
      path: "src/components/model_trainer.py",
      description: "Trains candidate machine learning models and saves the best one.",
      tag: "Model Trainer",
      tagVariant: "warning" as const,
      size: "3.4 KB",
    },
    {
      name: "requirements.txt",
      path: "requirements.txt",
      description: "A list of all libraries needed (Flask, pandas, scikit-learn, numpy).",
      tag: "Packages List",
      tagVariant: "outline" as const,
      size: "0.5 KB",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Friendly Header Profile */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-bg-card via-bg-card to-accent/5 border border-border/80 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                Ready
              </Badge>
              <span className="text-xs font-mono text-text-muted">Repository Overview</span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                {repo.name}
              </h1>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-muted hover:text-text-primary transition-colors"
                title="Open on GitHub"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <p className="text-sm text-text-secondary max-w-2xl leading-relaxed">
              This repository is a simple Machine Learning project. It lets users enter measurements
              into a web form, processes the numbers, and uses an AI model to predict classification
              results instantly.
            </p>
          </div>

          {/* 3 Simple Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to={`/repository/${repo.id}/chat`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-md shadow-accent/20 transition-all hover:scale-[1.02]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask AI About This Code</span>
            </Link>
            <Link
              to={`/repository/${repo.id}/files`}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-bg-secondary hover:bg-border/60 border border-border text-xs font-medium text-text-primary transition-colors"
            >
              <FolderTree className="w-4 h-4 text-text-muted" />
              <span>Browse Files</span>
            </Link>
            <Link
              to={`/repository/${repo.id}/architecture`}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-bg-secondary hover:bg-border/60 border border-border text-xs font-medium text-text-primary transition-colors"
            >
              <Network className="w-4 h-4 text-text-muted" />
              <span>Visual Map</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Simple Repository Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-bg-card border border-border/80">
          <div className="flex items-center gap-2 text-text-muted mb-1 text-xs">
            <FileCode className="w-4 h-4 text-accent" />
            <span>Total Files</span>
          </div>
          <div className="text-2xl font-bold font-mono text-text-primary">{repo.files} files</div>
          <p className="text-[11px] text-text-muted mt-1">17 source & config files</p>
        </div>

        <div className="p-4 rounded-xl bg-bg-card border border-border/80">
          <div className="flex items-center gap-2 text-text-muted mb-1 text-xs">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>Main Language</span>
          </div>
          <div className="text-2xl font-bold font-mono text-text-primary">Python</div>
          <p className="text-[11px] text-text-muted mt-1">72% of the project</p>
        </div>

        <div className="p-4 rounded-xl bg-bg-card border border-border/80">
          <div className="flex items-center gap-2 text-text-muted mb-1 text-xs">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Code Blocks</span>
          </div>
          <div className="text-2xl font-bold font-mono text-text-primary">{repo.chunks}</div>
          <p className="text-[11px] text-text-muted mt-1">Functions & classes</p>
        </div>

        <div className="p-4 rounded-xl bg-bg-card border border-border/80">
          <div className="flex items-center gap-2 text-text-muted mb-1 text-xs">
            <GitBranch className="w-4 h-4 text-blue-400" />
            <span>Branch</span>
          </div>
          <div className="text-2xl font-bold font-mono text-text-primary">{repo.branch}</div>
          <p className="text-[11px] text-text-muted mt-1">Default repository branch</p>
        </div>
      </div>

      {/* Main Section: "How This Project Works" (5 Step-by-Step Flow) */}
      <div className="p-6 rounded-2xl bg-bg-card border border-border/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/60">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-text-primary flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent" />
              <span>How This Project Works (Step-by-Step)</span>
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Follow the 5 simple steps this project uses to turn raw data into a live website.
            </p>
          </div>
          <span className="text-[11px] font-mono text-text-muted">5 Simple Steps</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          {projectSteps.map((step) => (
            <div
              key={step.step}
              className="relative p-4 rounded-xl bg-bg-secondary/60 hover:bg-bg-secondary border border-border/70 hover:border-accent/40 transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Step number badge & Icon */}
                <div className="flex items-center justify-between mb-3">
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent border border-accent/30 text-xs font-bold font-mono flex items-center justify-center">
                    {step.step}
                  </span>
                  <div className="p-1.5 rounded-lg bg-bg-card border border-border/80">
                    {step.icon}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xs font-bold text-text-primary group-hover:text-accent transition-colors">
                  {step.title}
                </h3>
                <span className="text-[10px] font-mono text-accent/80 block mt-0.5">
                  {step.simpleNote}
                </span>

                {/* Friendly explanation */}
                <p className="text-[11px] text-text-secondary mt-2.5 leading-relaxed">
                  {step.whatItDoes}
                </p>
              </div>

              {/* File button */}
              <div className="mt-4 pt-2.5 border-t border-border/50">
                <button
                  onClick={() => handleOpenSource(step.file)}
                  className="w-full text-left flex items-center justify-between text-[10px] font-mono text-text-muted hover:text-accent transition-colors"
                  title="View code for this step"
                >
                  <span className="truncate">{step.file.split("/").pop()}</span>
                  <ChevronRight className="w-3 h-3 shrink-0 ml-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Columns: How to Run on Your Computer + Important Files List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Quickstart Guide (How to Run It) */}
        <div className="p-5 rounded-xl bg-bg-card border border-border/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Terminal className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-text-primary">
                How to Run This Project on Your Computer
              </h3>
            </div>
            <p className="text-xs text-text-secondary mb-4">
              Want to test this project yourself? Open your terminal and run these 3 simple commands:
            </p>

            <div className="space-y-3">
              {/* Step 1 Command */}
              <div className="p-3 rounded-lg bg-bg-secondary/70 border border-border/80">
                <div className="flex items-center justify-between text-xs text-text-muted mb-1.5">
                  <span className="font-semibold text-text-primary">1. Install the required libraries</span>
                  <span className="text-[10px] font-mono">Terminal</span>
                </div>
                <div className="flex items-center justify-between bg-[#070a0e] px-2.5 py-1.5 rounded border border-border/60">
                  <code className="text-xs font-mono text-emerald-400">
                    pip install -r requirements.txt
                  </code>
                  <button
                    onClick={() => handleCopy("pip install -r requirements.txt")}
                    className="text-text-muted hover:text-text-primary p-1"
                    title="Copy command"
                  >
                    {copiedCmd === "pip install -r requirements.txt" ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Step 2 Command */}
              <div className="p-3 rounded-lg bg-bg-secondary/70 border border-border/80">
                <div className="flex items-center justify-between text-xs text-text-muted mb-1.5">
                  <span className="font-semibold text-text-primary">2. Start the website application</span>
                  <span className="text-[10px] font-mono">Terminal</span>
                </div>
                <div className="flex items-center justify-between bg-[#070a0e] px-2.5 py-1.5 rounded border border-border/60">
                  <code className="text-xs font-mono text-accent">
                    python application.py
                  </code>
                  <button
                    onClick={() => handleCopy("python application.py")}
                    className="text-text-muted hover:text-text-primary p-1"
                    title="Copy command"
                  >
                    {copiedCmd === "python application.py" ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Step 3 Command */}
              <div className="p-3 rounded-lg bg-bg-secondary/70 border border-border/80">
                <div className="flex items-center justify-between text-xs text-text-muted mb-1.5">
                  <span className="font-semibold text-text-primary">3. Open in your web browser</span>
                  <span className="text-[10px] font-mono">Browser</span>
                </div>
                <div className="flex items-center justify-between bg-[#070a0e] px-2.5 py-1.5 rounded border border-border/60">
                  <code className="text-xs font-mono text-blue-300">
                    http://localhost:5000
                  </code>
                  <span className="text-[10px] text-text-muted font-mono">Default Flask Port</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-border/50 text-[11px] text-text-muted flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
            <span>Works on Mac, Windows, and Linux with Python 3.8 or higher.</span>
          </div>
        </div>

        {/* Right Card: Important Files Explained */}
        <div className="p-5 rounded-xl bg-bg-card border border-border/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-semibold text-text-primary">
                  Important Files in This Project
                </h3>
              </div>
              <Link
                to={`/repository/${repo.id}/files`}
                className="text-xs font-mono text-accent hover:underline flex items-center gap-1"
              >
                <span>All Files</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <p className="text-xs text-text-secondary mb-3">
              Click on any file to read the code or ask questions about it:
            </p>

            <div className="space-y-2">
              {keyFiles.map((file) => (
                <div
                  key={file.path}
                  onClick={() => handleNavigateToFile(file.path)}
                  className="p-2.5 rounded-lg bg-bg-secondary/40 hover:bg-bg-secondary border border-border/70 hover:border-accent/40 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-text-primary group-hover:text-accent transition-colors">
                        {file.name}
                      </span>
                      <Badge variant={file.tagVariant} size="sm">
                        {file.tag}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-text-muted mt-0.5 truncate max-w-sm">
                      {file.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-text-muted hidden sm:inline">
                      {file.size}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-text-muted group-hover:text-text-primary group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border/50 text-[11px] text-text-muted flex items-center justify-between">
            <span>Need help understanding a specific line?</span>
            <Link
              to={`/repository/${repo.id}/chat`}
              className="text-accent hover:underline font-medium"
            >
              Ask AI Assistant →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
