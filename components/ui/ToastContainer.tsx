"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiCheckCircle, HiExclamationCircle, HiInformationCircle, HiX } from "react-icons/hi";
import { useToast } from "@/components/ui/ToastContext";

export default function ToastContainer() {
  const { toasts, dismissToast, pauseToast, resumeToast } = useToast();

  return (
    <div
      className="fixed bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto bg-[#1d4b47] text-[#f6efe4] px-4 py-3.5 rounded-xl shadow-2xl border border-[#dfbf83]/30 flex items-center justify-between gap-3 text-sm backdrop-blur-md"
            onMouseEnter={() => pauseToast(toast.id)}
            onMouseLeave={() => resumeToast(toast.id)}
            onFocusCapture={() => pauseToast(toast.id)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                resumeToast(toast.id);
              }
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === "undo" ? (
                <span className="w-2 h-2 rounded-full bg-[#dfbf83] shrink-0" />
              ) : toast.type === "error" ? (
                <HiExclamationCircle className="w-5 h-5 text-[#f7ebe8] shrink-0" />
              ) : toast.type === "info" ? (
                <HiInformationCircle className="w-5 h-5 text-[#dfbf83] shrink-0" />
              ) : (
                <HiCheckCircle className="w-5 h-5 text-[#dfbf83] shrink-0" />
              )}
              <span className="truncate font-medium">{toast.message}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismissToast(toast.id);
                  }}
                  className="min-h-11 px-3 bg-[#dfbf83] text-[#1d4b47] font-semibold text-xs rounded-md hover:bg-[#f6efe4] transition-colors shadow-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6efe4]"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="min-h-11 min-w-11 flex items-center justify-center text-[#f6efe4]/75 hover:text-[#f6efe4] p-1 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6efe4]"
                aria-label="Dismiss notification"
              >
                <HiX className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
