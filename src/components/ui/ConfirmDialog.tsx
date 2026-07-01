import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** A styled, animated confirm dialog — drop-in replacement for window.confirm(). */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") onConfirm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel, onConfirm]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl"
          >
            <button onClick={onCancel} className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-slate-500 hover:bg-ink-800 hover:text-slate-200">
              <X size={15} />
            </button>
            <div className="flex gap-4 p-5 pr-10">
              <span className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${danger ? "bg-red-500/15 text-red-400" : "bg-brand/15 text-brand-400"}`}>
                <AlertTriangle size={19} />
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-100">{title}</h3>
                <div className="mt-1 text-sm leading-relaxed text-slate-400">{message}</div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-ink-700/70 bg-ink-850/60 px-5 py-3.5">
              <button onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:bg-ink-800">
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm ${danger ? "bg-red-500 hover:bg-red-600" : "bg-brand hover:bg-brand-600"}`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
