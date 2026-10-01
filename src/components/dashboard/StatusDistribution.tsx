import React from 'react';
import { ApplicationStatus } from '../../types/application';
import { ArrowRight, CheckCircle2, TrendingUp } from 'lucide-react';

interface StatusDistributionProps {
  statusCounts: Record<ApplicationStatus, number>;
  total: number;
  onFilterByStatus?: (status: ApplicationStatus) => void;
}

const STAGES: {
  status: ApplicationStatus;
  label: string;
  barColor: string;
  dotColor: string;
  badgeBg: string;
}[] = [
  {
    status: 'Applied',
    label: 'Applied',
    barColor: 'bg-sky-500',
    dotColor: 'bg-sky-500',
    badgeBg: 'group-hover:border-sky-300 dark:group-hover:border-sky-700',
  },
  {
    status: 'Assessment',
    label: 'Assessment',
    barColor: 'bg-purple-500',
    dotColor: 'bg-purple-500',
    badgeBg: 'group-hover:border-purple-300 dark:group-hover:border-purple-700',
  },
  {
    status: 'Interview',
    label: 'Interview',
    barColor: 'bg-amber-500',
    dotColor: 'bg-amber-500',
    badgeBg: 'group-hover:border-amber-300 dark:group-hover:border-amber-700',
  },
  {
    status: 'Selected',
    label: 'Selected / Offer',
    barColor: 'bg-emerald-500',
    dotColor: 'bg-emerald-500',
    badgeBg: 'group-hover:border-emerald-300 dark:group-hover:border-emerald-700',
  },
  {
    status: 'Rejected',
    label: 'Rejected',
    barColor: 'bg-rose-400',
    dotColor: 'bg-rose-400',
    badgeBg: 'group-hover:border-rose-300 dark:group-hover:border-rose-700',
  },
];

export const StatusDistribution: React.FC<StatusDistributionProps> = ({
  statusCounts,
  total,
  onFilterByStatus,
}) => {
  // Conversion metrics for students
  const interviewCount = (statusCounts.Interview || 0) + (statusCounts.Selected || 0);
  const interviewRate = total > 0 ? Math.round((interviewCount / total) * 100) : 0;
  const offerRate = total > 0 ? Math.round(((statusCounts.Selected || 0) / total) * 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              Application Pipeline Funnel
            </h3>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {total} Total
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual pipeline distribution. Click any stage to filter your applications.
          </p>
        </div>

        {/* Student Success Metrics */}
        {total > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Interview Rate: {interviewRate}%</span>
            </div>
            {statusCounts.Selected > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Offer Rate: {offerRate}%</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar Funnel */}
      <div className="w-full h-3.5 rounded-full bg-slate-100 dark:bg-slate-800/80 flex overflow-hidden p-0.5 gap-1 shadow-inner">
        {total === 0 ? (
          <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-full" />
        ) : (
          STAGES.map((stage) => {
            const count = statusCounts[stage.status] || 0;
            const pct = (count / total) * 100;
            if (pct === 0) return null;
            return (
              <div
                key={stage.status}
                style={{ width: `${pct}%` }}
                title={`${stage.label}: ${count} (${Math.round(pct)}%)`}
                className={`h-full rounded-sm ${stage.barColor} transition-all duration-500 hover:brightness-110 cursor-pointer`}
                onClick={() => onFilterByStatus?.(stage.status)}
              />
            );
          })
        )}
      </div>

      {/* Stage Items Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
        {STAGES.map((stage) => {
          const count = statusCounts[stage.status] || 0;
          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <button
              type="button"
              key={stage.status}
              onClick={() => onFilterByStatus?.(stage.status)}
              className={`p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-left transition-all duration-150 hover:bg-white dark:hover:bg-slate-850 hover:shadow-sm hover:-translate-y-0.5 group focus-visible:ring-2 focus-visible:ring-brand-500 ${stage.badgeBg}`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <div className="flex items-center gap-1.5 truncate">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${stage.dotColor}`} />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white truncate">
                    {stage.label}
                  </span>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-all -translate-x-1 group-hover:translate-x-0" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {count}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {percentage}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
