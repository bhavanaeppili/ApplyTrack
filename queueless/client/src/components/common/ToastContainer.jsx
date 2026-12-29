import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: { icon: CheckCircle2, cls: 'text-emerald-600', bg: 'bg-white border-emerald-200' },
  error: { icon: AlertCircle, cls: 'text-rose-600', bg: 'bg-white border-rose-200' },
  warning: { icon: AlertTriangle, cls: 'text-amber-600', bg: 'bg-white border-amber-200' },
  info: { icon: Info, cls: 'text-teal-600', bg: 'bg-white border-teal-200' },
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const meta = ICONS[t.type] || ICONS.info;
        const Icon = meta.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-elevated animate-slide-in-right ${meta.bg}`}
            role="alert"
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${meta.cls}`} />
            <p className="text-sm font-medium text-navy-900 flex-1 leading-snug">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-navy-700 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
