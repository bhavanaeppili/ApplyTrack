import React from 'react';
import { Clock, ChevronRight, AlertCircle, Sparkles, AlertTriangle, Flame } from 'lucide-react';
import { Application } from '../../types/application';
import { formatDate, getDeadlineInfo } from '../../utils/dateUtils';
import { StatusBadge } from '../applications/StatusBadge';

interface UpcomingDeadlinesProps {
  applications: Application[];
  onView: (app: Application) => void;
  onGoToApplications: () => void;
}

export const UpcomingDeadlines: React.FC<UpcomingDeadlinesProps> = ({
  applications,
  onView,
  onGoToApplications,
}) => {
  // Filter for applications that have a deadline and are not yet selected/rejected
  const itemsWithDeadline = applications
    .filter((a) => Boolean(a.deadline) && a.status !== 'Rejected')
    .sort((a, b) => {
      const dateA = a.deadline || '';
      const dateB = b.deadline || '';
      return dateA.localeCompare(dateB);
    })
    .slice(0, 5);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Upcoming Deadlines
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Action items requiring your attention
              </p>
            </div>
          </div>
          <button
            onClick={onGoToApplications}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 flex items-center gap-0.5 hover:underline focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {itemsWithDeadline.length === 0 ? (
          <div className="py-10 text-center bg-slate-50/70 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 my-2">
            <Sparkles className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No pending deadlines
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              Add deadlines to your applications to track interviews and assessments.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {itemsWithDeadline.map((app) => {
              const deadlineInfo = getDeadlineInfo(app.deadline);
              const isOverdue = deadlineInfo.status === 'passed';
              const isToday = deadlineInfo.status === 'today';
              const isTomorrow = deadlineInfo.status === 'tomorrow';
              const isUrgent = isOverdue || isToday || isTomorrow;

              let borderAccent = 'border-l-slate-200 dark:border-l-slate-700';
              let badgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
              let UrgencyIcon = Clock;

              if (isOverdue) {
                borderAccent = 'border-l-rose-500';
                badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-900';
                UrgencyIcon = AlertTriangle;
              } else if (isToday) {
                borderAccent = 'border-l-rose-500';
                badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-900 animate-pulse';
                UrgencyIcon = Flame;
              } else if (isTomorrow) {
                borderAccent = 'border-l-amber-500';
                badgeColor = 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-900';
                UrgencyIcon = Clock;
              } else {
                borderAccent = 'border-l-brand-500';
                badgeColor = 'bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-950/70 dark:text-brand-300 dark:border-brand-900';
              }

              return (
                <div
                  key={app.id}
                  onClick={() => onView(app)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onView(app);
                    }
                  }}
                  className={`flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 border-l-4 ${borderAccent} hover:border-brand-300 dark:hover:border-brand-700 hover:bg-white dark:hover:bg-slate-850 hover:shadow-sm transition-all duration-150 cursor-pointer group focus-visible:ring-2 focus-visible:ring-brand-500`}
                >
                  <div className="flex items-center gap-3 overflow-hidden min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs flex-shrink-0 group-hover:text-brand-600 transition-colors shadow-2xs">
                      {app.company.charAt(0).toUpperCase()}
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                          {app.company}
                        </p>
                        <div className="hidden sm:block">
                          <StatusBadge status={app.status} size="sm" />
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {app.role}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 ml-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md ${badgeColor}`}
                    >
                      {isUrgent && <UrgencyIcon className="w-3 h-3 flex-shrink-0" />}
                      <span>{deadlineInfo.label}</span>
                    </span>
                    <p className="text-[11px] font-medium text-slate-400 mt-1">
                      {formatDate(app.deadline)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span>Deadlines update dynamically based on the current calendar date.</span>
      </div>
    </div>
  );
};
