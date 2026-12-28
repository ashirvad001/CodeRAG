import React, { useEffect } from "react";
import { Modal } from "../ui/Modal";
import { useUiStore } from "../../store/uiStore";

export const ShortcutsModal: React.FC = () => {
  const { isShortcutsModalOpen, setShortcutsModalOpen } = useUiStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + /
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        setShortcutsModalOpen(!isShortcutsModalOpen);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isShortcutsModalOpen, setShortcutsModalOpen]);

  const shortcuts = [
    { key: "⌘ K / Ctrl+K", desc: "Open global command palette & symbol search" },
    { key: "⌘ / / Ctrl+/", desc: "Toggle keyboard shortcuts cheat sheet" },
    { key: "⌘ P / Ctrl+P", desc: "Quick jump to repository files" },
    { key: "Enter", desc: "Send message in AI Assistant" },
    { key: "Shift + Enter", desc: "Insert newline in message input" },
    { key: "Esc", desc: "Close open modal, drawer, or inspector" },
    { key: "↑ / ↓", desc: "Navigate suggestions or command palette" },
  ];

  return (
    <Modal
      isOpen={isShortcutsModalOpen}
      onClose={() => setShortcutsModalOpen(false)}
      title="Keyboard Shortcuts"
      maxWidth="md"
    >
      <div className="space-y-3">
        <p className="text-xs text-text-secondary mb-4">
          Boost your repository exploration speed with keyboard-first workflows.
        </p>

        <div className="space-y-2">
          {shortcuts.map((sc, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-2.5 rounded-md bg-bg-secondary/60 border border-border"
            >
              <span className="text-xs text-text-primary">{sc.desc}</span>
              <kbd className="font-mono text-[11px] px-2 py-1 rounded bg-bg-card border border-border-highlight text-text-secondary font-medium">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
