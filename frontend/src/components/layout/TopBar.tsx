import React from "react";
import { Link } from "react-router-dom";
import {
  Code2,
  GitBranch,
  Search,
  Settings as SettingsIcon,
  SlidersHorizontal,
  Sun,
  Moon,
  Menu,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useRepositoryStore } from "../../store/repositoryStore";
import { useUiStore } from "../../store/uiStore";
import { useSettingsStore } from "../../store/settingsStore";
import { Tooltip } from "../ui/Tooltip";
import { GithubIcon } from "../ui/Icons";

export const TopBar: React.FC = () => {
  const { currentRepo, currentBranch, setCurrentBranch } = useRepositoryStore();
  const {
    isAdvancedMode,
    toggleAdvancedMode,
    toggleCommandPalette,
    setMobileDrawerOpen,
  } = useUiStore();
  const { theme, updateSettings } = useSettingsStore();

  const handleThemeToggle = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    updateSettings({ theme: nextTheme });
  };

  const getStatusIndicator = () => {
    if (!currentRepo) {
      return (
        <span className="flex items-center gap-1.5 text-xs text-text-muted font-mono">
          <span className="w-2 h-2 rounded-full bg-text-muted/40" />
          <span>Not connected</span>
        </span>
      );
    }
    if (currentRepo.status === "indexing") {
      return (
        <span className="flex items-center gap-1.5 text-xs text-warning font-mono">
          <Loader2 className="w-3 h-3 animate-spin text-warning" />
          <span>Indexing</span>
        </span>
      );
    }
    if (currentRepo.status === "error") {
      return (
        <span className="flex items-center gap-1.5 text-xs text-error font-mono">
          <AlertCircle className="w-3 h-3 text-error" />
          <span>Error</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1.5 text-xs text-success font-mono">
        <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
        <span>Ready</span>
      </span>
    );
  };

  return (
    <header className="h-14 border-b border-border bg-bg-card/80 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-4">
      {/* Left side: Hamburger (mobile), Logo, Repository, Branch, Status */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="md:hidden p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
          aria-label="Open mobile navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          to="/"
          className="flex items-center gap-2 group shrink-0"
          aria-label="CodeRAG Home"
        >
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-glow-accent group-hover:scale-105 transition-transform">
            <Code2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-text-primary hidden sm:inline">
            Code<span className="text-accent">RAG</span>
          </span>
        </Link>

        {currentRepo && (
          <>
            <span className="text-border-highlight hidden sm:inline">/</span>

            {/* Owner / Name */}
            <div className="flex items-center gap-1.5 min-w-0">
              <GithubIcon className="w-4 h-4 text-text-secondary shrink-0 hidden sm:inline" />
              <Link
                to={`/repository/${currentRepo.id}`}
                className="font-mono text-xs sm:text-sm font-medium text-text-primary hover:text-accent truncate transition-colors"
                title={`${currentRepo.owner}/${currentRepo.name}`}
              >
                {currentRepo.owner}/<span className="font-semibold">{currentRepo.name}</span>
              </Link>
            </div>

            {/* Status dot */}
            <div className="hidden sm:block shrink-0">{getStatusIndicator()}</div>

            {/* Branch Selector */}
            <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded bg-bg-secondary border border-border/80 text-xs font-mono text-text-secondary">
              <GitBranch className="w-3.5 h-3.5 text-accent" />
              <select
                value={currentBranch}
                onChange={(e) => setCurrentBranch(e.target.value)}
                className="bg-transparent text-xs font-mono text-text-primary outline-none cursor-pointer"
                aria-label="Select Git branch"
              >
                <option value="main" className="bg-bg-card text-text-primary">main</option>
                <option value="develop" className="bg-bg-card text-text-primary">develop</option>
                <option value="feat/rag-opt" className="bg-bg-card text-text-primary">feat/rag-opt</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* Center: Quick Search Command Palette Trigger */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <button
          onClick={toggleCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-md bg-bg-secondary/80 hover:bg-bg-secondary border border-border text-xs text-text-secondary hover:text-text-primary transition-all shadow-inner"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-text-muted" />
            <span>Search files, symbols, classes...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 font-mono text-[10px] bg-bg-card px-1.5 py-0.5 rounded border border-border-highlight text-text-muted">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right side: Advanced Mode Toggle, Theme, Settings, Links */}
      <div className="flex items-center gap-2">
        {/* Advanced Mode Toggle */}
        <Tooltip
          content={
            isAdvancedMode
              ? "Advanced Mode ON: Showing RAG retrieval pipelines, RRF fusion, and grounding latencies"
              : "Calm View: Click to enable Advanced Mode with RAG-engineer observability"
          }
        >
          <button
            onClick={toggleAdvancedMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-all ${
              isAdvancedMode
                ? "bg-accent/15 border-accent text-indigo-300 shadow-glow-accent"
                : "bg-bg-secondary border-border text-text-secondary hover:text-text-primary"
            }`}
            aria-pressed={isAdvancedMode}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline">Advanced</span>
            {isAdvancedMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            )}
          </button>
        </Tooltip>

        {/* Global Search trigger for mobile */}
        <button
          onClick={toggleCommandPalette}
          className="md:hidden p-2 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
          aria-label="Open search palette"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* External GitHub link */}
        {currentRepo && (
          <a
            href={currentRepo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors hidden sm:inline-flex"
            title="Open on GitHub"
            aria-label="Open repository on GitHub"
          >
            <GithubIcon className="w-4 h-4" />
          </a>
        )}

        {/* Theme Toggle */}
        <Tooltip content={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}>
          <button
            onClick={handleThemeToggle}
            className="p-2 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </Tooltip>

        {/* Settings button */}
        <Tooltip content="Settings">
          <Link
            to="/settings"
            className="p-2 rounded text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
            aria-label="Application Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </Link>
        </Tooltip>

        {/* User avatar indicator */}
        <div
          className="w-7 h-7 rounded-full bg-gradient-to-tr from-accent to-purple-600 flex items-center justify-center text-white text-xs font-semibold select-none ring-1 ring-border-highlight"
          title="Developer profile"
        >
          PV
        </div>
      </div>
    </header>
  );
};
