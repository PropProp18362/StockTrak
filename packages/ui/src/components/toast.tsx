"use client";

import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

import { cn } from "../lib/cn";

interface ToastOptions {
  title?: string;
  description?: string;
  duration?: number;
  action?: React.ReactNode;
  variant?: "default" | "destructive";
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = React.createContext<ToastContextValue | undefined>(undefined);

type ToastInternal = ToastOptions & { id: string };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastInternal[]>([]);

  const removeToast = React.useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);
      setToasts((current) => [...current, { id, ...options }]);
      return id;
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        {toasts.map((toastItem) => (
          <ToastPrimitive.Root
            key={toastItem.id}
            className={cn(
              "group relative flex w-full max-w-md items-start gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/80 px-5 py-4 text-sm text-foreground shadow-[0_24px_48px_-22px_rgba(88,86,214,0.3)] backdrop-blur-xl transition-all",
              "dark:bg-slate-900/80",
              toastItem.variant === "destructive"
                ? "border-destructive/30 bg-destructive/15 text-destructive-foreground"
                : ""
            )}
            duration={toastItem.duration ?? 5000}
            onOpenChange={(open) => {
              if (!open) {
                removeToast(toastItem.id);
              }
            }}
          >
            <div className="flex flex-col gap-1">
              {toastItem.title ? (
                <ToastPrimitive.Title className="text-sm font-semibold text-foreground">
                  {toastItem.title}
                </ToastPrimitive.Title>
              ) : null}
              {toastItem.description ? (
                <ToastPrimitive.Description className="text-xs text-muted-foreground">
                  {toastItem.description}
                </ToastPrimitive.Description>
              ) : null}
            </div>
            {toastItem.action}
            <ToastPrimitive.Close className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/40 text-xs text-muted-foreground transition-colors hover:bg-white/60">
              ✕
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-6 right-6 z-[100] flex w-full max-w-md flex-col gap-3" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context.toast;
}

export const Toaster = ToastProvider;
