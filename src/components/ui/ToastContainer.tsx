"use client";

import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, dismissToast } = useStudyBuddy();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)]">
      {toasts.map((toast) => {
        const Icon =
          toast.type === "success"
            ? CheckCircle2
            : toast.type === "error"
            ? AlertCircle
            : Info;
        const accent =
          toast.type === "success"
            ? "text-emerald-600 bg-[#DDF8E9]"
            : toast.type === "error"
            ? "text-rose-600 bg-[#FFE8E8]"
            : "text-[#7257E8] bg-[#EEE9FF]";

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-2xl bg-white border border-[#EBEAF2] p-3.5 shadow-[0_12px_32px_rgba(32,33,54,0.12)] animate-in fade-in slide-in-from-bottom-2"
          >
            <div className={`p-1.5 rounded-xl shrink-0 ${accent}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202136]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#777A91] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#777A91] hover:text-[#202136] p-1 rounded-lg"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
