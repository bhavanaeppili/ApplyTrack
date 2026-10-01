import React from 'react';
import { Briefcase, ChevronRight, Plus, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { Application } from '../../types/application';
import { StatusBadge } from '../applications/StatusBadge';
import { formatDate } from '../../utils/dateUtils';

interface RecentApplicationsProps {
  applications: Application[];
  onView: (app: Application) => void;
  onGoToApplications: () => void;
  onAddNew: () => void;
}

export const RecentApplications: React.FC<RecentApplicationsProps> = ({
  applications,
  onView,
  onGoToApplications,
  onAddNew,
}) => {
  const recentApps = [...applications]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Recent Applications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest roles added to your tracker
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

        {recentApps.length === 0 ? (
          <div className="py-10 text-center bg-slate-50/70 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 my-2">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto mb-2">
              <Briefcase className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No applications yet
            </p>
            <p className="text-xs text-slate-400 mt-1 mb-4 max-w-xs mx-auto">
              Start tracking your internship journey today!
            </p>
            <button
              onClick={onAddNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-600 rounded-xl shadow-sm hover:bg-brand-700 transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Application</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentApps.map((app) => (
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
                className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-white dark:hover:bg-slate-850 hover:shadow-sm transition-all duration-150 cursor-pointer group focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <div className="flex items-center gap-3 overflow-hidden min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-50 to-indigo-50 dark:from-brand-950/80 dark:to-slate-800 border border-brand-100 dark:border-brand-900/60 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-xs flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                    {app.company.charAt(0).toUpperCase()}
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {app.company}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">{app.role}</span>
                      {app.location && (
                        <span className="hidden md:inline-flex items-center gap-0.5 text-[11px] text-slate-400 flex-shrink-0">
                          • <MapPin className="w-2.5 h-2.5" />
                          <span className="truncate max-w-[120px]">{app.location}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  <div className="text-right hidden sm:block">
                    <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{formatDate(app.applyDate)}</span>
                    </div>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-all -translate-x-1 group-hover:translate-x-0 hidden sm:block" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-400 font-medium">Showing 5 most recent</span>
        <button
          onClick={onAddNew}
          className="font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-brand-500 rounded p-0.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Quick Add Application</span>
        </button>
      </div>
    </div>
  );
};
