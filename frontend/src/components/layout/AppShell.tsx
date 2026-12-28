import React from "react";
import { Outlet } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import { SourceInspector } from "../code/SourceInspector";
import { CommandPalette } from "./CommandPalette";
import { ShortcutsModal } from "./ShortcutsModal";
import { ToastContainer } from "../ui/Toast";

export const AppShell: React.FC = () => {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-bg-primary text-text-primary">
      {/* Top Navigation */}
      <TopBar />

      {/* Main Workspace Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Page Content */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden relative">
          <Outlet />
        </main>

        {/* Floating / Split Source Inspector Drawer */}
        <SourceInspector />
      </div>

      {/* Global Status Bar */}
      <StatusBar />

      {/* Command Palette */}
      <CommandPalette />

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal />

      {/* Global Notifications */}
      <ToastContainer />
    </div>
  );
};
