import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-16 lg:bottom-6 right-3 sm:right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 sm:px-0"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const config = {
    success: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />,
      border: 'border-emerald-200/80 dark:border-emerald-800/80',
    },
    error: {
      icon: <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />,
      border: 'border-rose-200/80 dark:border-rose-800/80',
    },
    info: {
      icon: <Info className="w-4 h-4 text-brand-500 shrink-0" />,
      border: 'border-brand-200/80 dark:border-brand-800/80',
    },
  }[toast.type];

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-center justify-between gap-3 p-3.5 bg-white dark:bg-slate-900 border ${config.border} rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/50 text-sm font-semibold text-slate-900 dark:text-white transition-all transform animate-slideUp`}
    >
      <div className="flex items-center gap-2.5 overflow-hidden">
        {config.icon}
        <span className="truncate text-xs sm:text-sm font-semibold">{toast.message}</span>
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
