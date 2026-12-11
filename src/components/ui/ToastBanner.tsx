import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import React from 'react';
import { useToast } from '../../context/ToastContext';

export function ToastBanner() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="clay-glass pointer-events-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm text-slate-900 shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            {toast.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
            ) : toast.tone === 'warning' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-orange-500" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-blue-600" />
            )}
            <span className="font-medium">{toast.title}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
