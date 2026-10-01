import React from 'react';
import { LucideIcon, ArrowUpRight } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  colorScheme: 'brand' | 'blue' | 'amber' | 'emerald' | 'rose' | 'purple';
  percentage?: number;
  onClick?: () => void;
}

const colorMap = {
  brand: {
    bg: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 dark:bg-brand-500/15',
    border: 'hover:border-brand-400 dark:hover:border-brand-600',
    topBar: 'bg-brand-500',
    badge: 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300',
  },
  blue: {
    bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 dark:bg-blue-500/15',
    border: 'hover:border-blue-400 dark:hover:border-blue-600',
    topBar: 'bg-blue-500',
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  },
  amber: {
    bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 dark:bg-amber-500/15',
    border: 'hover:border-amber-400 dark:hover:border-amber-600',
    topBar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  emerald: {
    bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15',
    border: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    topBar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  rose: {
    bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 dark:bg-rose-500/15',
    border: 'hover:border-rose-400 dark:hover:border-rose-600',
    topBar: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  purple: {
    bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 dark:bg-purple-500/15',
    border: 'hover:border-purple-400 dark:hover:border-purple-600',
    topBar: 'bg-purple-500',
    badge: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  colorScheme,
  percentage,
  onClick,
}) => {
  const colors = colorMap[colorScheme] || colorMap.brand;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-all duration-200 overflow-hidden flex flex-col justify-between ${
        colors.border
      } ${
        onClick
          ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-500'
          : ''
      }`}
    >
      {/* Top accent hairline */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${colors.topBar} opacity-80 group-hover:opacity-100 transition-opacity`}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            {label}
          </span>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {value}
            </span>
            {percentage !== undefined && (
              <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${colors.badge}`}>
                {percentage}%
              </span>
            )}
          </div>
        </div>

        <div
          className={`p-2.5 rounded-xl ${colors.bg} flex-shrink-0 transition-transform group-hover:scale-110 duration-200`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
          {subtitle}
        </span>
        {onClick && (
          <span className="text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors ml-1 flex-shrink-0">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
    </div>
  );
};
