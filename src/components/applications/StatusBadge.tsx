import React from 'react';
import { ApplicationStatus } from '../../types/application';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<
  ApplicationStatus,
  { label: string; bg: string; dot: string; glow?: string }
> = {
  Applied: {
    label: 'Applied',
    bg: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/80',
    dot: 'bg-sky-500',
  },
  Assessment: {
    label: 'Assessment',
    bg: 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/80',
    dot: 'bg-purple-500',
  },
  Interview: {
    label: 'Interview',
    bg: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80',
    dot: 'bg-amber-500 ring-2 ring-amber-400/40 animate-pulse',
    glow: 'shadow-sm shadow-amber-500/10',
  },
  Selected: {
    label: 'Selected / Offer',
    bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80',
    dot: 'bg-emerald-500 ring-2 ring-emerald-400/40',
    glow: 'shadow-sm shadow-emerald-500/10',
  },
  Rejected: {
    label: 'Rejected',
    bg: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/80',
    dot: 'bg-rose-400',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const config = statusConfig[status] || statusConfig.Applied;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border transition-all select-none tracking-tight ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      } ${config.bg} ${config.glow || ''}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
};
