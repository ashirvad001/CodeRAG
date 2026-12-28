import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  FolderTree,
  Network,
  Cpu,
  Database,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useUiStore } from "../../store/uiStore";
import { useRepositoryStore } from "../../store/repositoryStore";
import { Tooltip } from "../ui/Tooltip";

export const Sidebar: React.FC = () => {
  const {
    isSidebarCollapsed,
    toggleSidebar,
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    isAdvancedMode,
  } = useUiStore();
  const currentRepo = useRepositoryStore((s) => s.currentRepo);
  const repoId = currentRepo?.id || "demo";

  const repositoryNavItems = [
    {
      to: `/repository/${repoId}`,
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      end: true,
    },
    {
      to: `/repository/${repoId}/chat`,
      label: "AI Assistant",
      icon: <MessageSquare className="w-4 h-4 shrink-0" />,
    },
    {
      to: `/repository/${repoId}/files`,
      label: "Files",
      icon: <FolderTree className="w-4 h-4 shrink-0" />,
    },
    {
      to: `/repository/${repoId}/architecture`,
      label: "Architecture",
      icon: <Network className="w-4 h-4 shrink-0" />,
    },
  ];

  const advancedNavItems = [
    {
      to: `/repository/${repoId}/retrieval`,
      label: "Retrieval",
      icon: <Cpu className="w-4 h-4 shrink-0" />,
    },
    {
      to: `/repository/${repoId}/index`,
      label: "Index",
      icon: <Database className="w-4 h-4 shrink-0" />,
    },
  ];

  const systemNavItems = [
    {
      to: "/settings",
      label: "Settings",
      icon: <SettingsIcon className="w-4 h-4 shrink-0" />,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full select-none">
      {/* Navigation Groups */}
      <div className="flex-1 py-4 px-2 space-y-6 overflow-y-auto">
        {/* REPOSITORY SECTION */}
        <div>
          {!isSidebarCollapsed && (
            <div className="px-2.5 mb-2 text-[10px] font-mono uppercase tracking-wider text-text-muted">
              Repository
            </div>
          )}
          <nav className="space-y-1">
            {repositoryNavItems.map((item) => {
              const navLink = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                      isActive
                        ? "bg-accent text-white shadow-sm font-semibold"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                    }`
                  }
                >
                  {item.icon}
                  {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );

              return isSidebarCollapsed ? (
                <Tooltip key={item.to} content={item.label} position="right">
                  {navLink}
                </Tooltip>
              ) : (
                navLink
              );
            })}
          </nav>
        </div>

        {/* ADVANCED RAG DEBUG SECTION (ONLY VISIBLE WHEN ADVANCED MODE IS ON) */}
        {isAdvancedMode && (
          <div className="pt-2 border-t border-border/60">
            {!isSidebarCollapsed && (
              <div className="px-2.5 mb-2 text-[10px] font-mono uppercase tracking-wider text-accent flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span>RAG Telemetry</span>
              </div>
            )}
            <nav className="space-y-1">
              {advancedNavItems.map((item) => {
                const navLink = (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                        isActive
                          ? "bg-accent text-white shadow-sm font-semibold"
                          : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                      }`
                    }
                  >
                    {item.icon}
                    {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );

                return isSidebarCollapsed ? (
                  <Tooltip key={item.to} content={item.label} position="right">
                    {navLink}
                  </Tooltip>
                ) : (
                  navLink
                );
              })}
            </nav>
          </div>
        )}

        {/* SYSTEM SECTION */}
        <div>
          {!isSidebarCollapsed && (
            <div className="px-2.5 mb-2 text-[10px] font-mono uppercase tracking-wider text-text-muted">
              System
            </div>
          )}
          <nav className="space-y-1">
            {systemNavItems.map((item) => {
              const navLink = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                      isActive
                        ? "bg-accent text-white shadow-sm font-semibold"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                    }`
                  }
                >
                  {item.icon}
                  {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );

              return isSidebarCollapsed ? (
                <Tooltip key={item.to} content={item.label} position="right">
                  {navLink}
                </Tooltip>
              ) : (
                navLink
              );
            })}
          </nav>
        </div>
      </div>

      {/* Collapse affordance (desktop) */}
      <div className="p-2 border-t border-border hidden md:flex items-center justify-between">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-colors text-xs gap-2"
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[11px] font-mono">Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block border-r border-border bg-bg-card/95 transition-all duration-200 shrink-0 ${
          isSidebarCollapsed ? "w-16" : "w-56"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-64 h-full bg-bg-card border-r border-border flex flex-col animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <span className="font-semibold text-sm text-text-primary">
                Code<span className="text-accent">RAG</span> Navigation
              </span>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded text-text-secondary hover:text-text-primary"
              >
                ✕
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
