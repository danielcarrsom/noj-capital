"use client";

import { clsx } from "clsx";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode
} from "react";

export function AdminCard({
  children,
  className,
  title,
  action
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}) {
  return (
    <section
      className={clsx(
        "rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]",
        className
      )}
    >
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title ? <h2 className="text-base font-semibold text-[#fafafa]">{title}</h2> : null}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

export function StatCard({
  label,
  value,
  sub
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-[rgba(244,244,246,0.06)] bg-[#0a0a0a] px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717a]">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tracking-tight text-[#fafafa]">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-[#a1a1aa]">{sub}</p> : null}
    </div>
  );
}

export function AdminSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 rounded-lg bg-[rgba(244,244,246,0.06)]" />
      ))}
    </div>
  );
}

export function AdminError({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-full border border-red-400/40 px-3 py-1 text-xs hover:bg-red-500/20"
        >
          <RefreshCw className="h-3 w-3" /> Retry
        </button>
      ) : null}
    </div>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  loading,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50",
        variant === "primary" && "bg-white text-black hover:bg-[#e4e4e7]",
        variant === "ghost" &&
          "border border-[rgba(244,244,246,0.15)] text-[#fafafa] hover:bg-[rgba(244,244,246,0.06)]",
        variant === "danger" &&
          "border border-red-500/40 text-red-300 hover:bg-red-500/15",
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

type Toast = { id: number; type: "success" | "error"; text: string };

const ToastCtx = createContext<{
  toast: (type: Toast["type"], text: string) => void;
} | null>(null);

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const toast = useCallback((type: Toast["type"], text: string) => {
    const id = Date.now();
    setItems((prev) => [...prev, { id, type, text }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={clsx(
              "pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm shadow-lg",
              t.type === "success"
                ? "border border-emerald-500/30 bg-emerald-950 text-emerald-200"
                : "border border-red-500/30 bg-red-950 text-red-200"
            )}
          >
            {t.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useAdminToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useAdminToast requires AdminToastProvider");
  return ctx;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  danger,
  onConfirm,
  onCancel
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] p-6">
        <h3 className="text-lg font-semibold text-[#fafafa]">{title}</h3>
        <p className="mt-2 text-sm text-[#a1a1aa]">{body}</p>
        <div className="mt-6 flex justify-end gap-2">
          <AdminButton variant="ghost" onClick={onCancel}>
            Cancel
          </AdminButton>
          <AdminButton variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
