"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from "react";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface UI_Toast {
  id: string;
  message: string;
  type: "success" | "info" | "error" | "undo";
  action?: ToastAction;
}

interface ToastContextValue {
  toasts: UI_Toast[];
  showToast: (
    message: string,
    type?: UI_Toast["type"],
    action?: ToastAction,
    durationMs?: number
  ) => string;
  dismissToast: (id: string) => void;
  pauseToast: (id: string) => void;
  resumeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<UI_Toast[]>([]);
  const timers = useRef(
    new Map<string, { timeout: ReturnType<typeof setTimeout> | null; startedAt: number; remaining: number }>()
  );

  const dismissToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer?.timeout) clearTimeout(timer.timeout);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (!timer) return;
    if (timer.timeout) clearTimeout(timer.timeout);
    timer.startedAt = Date.now();
    timer.timeout = setTimeout(() => {
      timers.current.delete(id);
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, timer.remaining);
  }, []);

  const pauseToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (!timer?.timeout) return;
    if (timer.timeout) clearTimeout(timer.timeout);
    timer.timeout = null;
    timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
  }, []);

  const resumeToast = useCallback((id: string) => {
    scheduleToast(id);
  }, [scheduleToast]);

  useEffect(() => () => {
    timers.current.forEach((timer) => {
      if (timer.timeout) clearTimeout(timer.timeout);
    });
    timers.current.clear();
  }, []);

  const showToast = useCallback(
    (
      message: string,
      type: UI_Toast["type"] = "success",
      action?: ToastAction,
      durationMs = 3800
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => {
        const filtered = prev.filter((t) => t.message !== message);
        return [...filtered, { id, message, type, action }];
      });
      if (durationMs > 0) {
        timers.current.set(id, { timeout: null, startedAt: Date.now(), remaining: durationMs });
        scheduleToast(id);
      }
      return id;
    },
    [scheduleToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast, pauseToast, resumeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
