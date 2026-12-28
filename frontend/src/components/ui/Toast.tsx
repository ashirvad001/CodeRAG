import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToastStore } from "../../store/toastStore";
export { useToastStore };
export type { ToastItem } from "../../store/toastStore";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 bg-bg-card border border-border shadow-panel rounded-card text-sm text-text-primary animate-in slide-in-from-bottom-2 duration-150"
          role="status"
        >
          {toast.type === "success" && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}
          {toast.type === "error" && <AlertCircle className="w-4 h-4 text-error shrink-0" />}
          {toast.type === "info" && <Info className="w-4 h-4 text-accent shrink-0" />}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-text-muted hover:text-text-primary p-0.5 rounded"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
