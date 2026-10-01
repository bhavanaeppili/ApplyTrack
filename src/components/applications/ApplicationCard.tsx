import React from 'react';
import {
  ExternalLink,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { Application } from '../../types/application';
import { StatusBadge } from './StatusBadge';
import { formatDate, getDeadlineInfo } from '../../utils/dateUtils';

interface ApplicationCardProps {
  application: Application;
  onView: (app: Application) => void;
  onEdit: (app: Application) => void;
  onDelete: (app: Application) => void;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onView,
  onEdit,
  onDelete,
}) => {
  const deadlineInfo = getDeadlineInfo(application.deadline);
  const isOverdue = deadlineInfo.status === 'passed';
  const isToday = deadlineInfo.status === 'today';
  const isTomorrow = deadlineInfo.status === 'tomorrow';

  return (
    <div
      onClick={() => onView(application)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onView(application);
        }
      }}
      className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-brand-300 dark:hover:border-brand-700/80 transition-all duration-200 cursor-pointer flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-brand-500 overflow-hidden"
    >
      <div>
        {/* Header: Company Avatar & Name + Status Badge */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-50 to-indigo-50 dark:from-brand-950/80 dark:to-slate-800 border border-brand-100 dark:border-brand-900/60 flex items-center justify-center text-brand-600 dark:text-brand-400 font-extrabold text-base flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
              {application.company.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                {application.company}
              </h3>
              {application.location ? (
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{application.location}</span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">Position Tracked</span>
              )}
            </div>
          </div>
          <StatusBadge status={application.status} size="sm" />
        </div>

        {/* Role & Compensation */}
        <div className="mb-3.5">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
            {application.role}
          </h4>
          {application.salary && (
            <div className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50/80 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md mt-1.5 border border-emerald-200/50 dark:border-emerald-900/50">
              <DollarSign className="w-3 h-3" />
              <span>{application.salary}</span>
            </div>
          )}
        </div>

        {/* Notes preview if available */}
        {application.notes && (
          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 bg-slate-50/90 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] leading-relaxed mb-3">
            {application.notes}
          </p>
        )}
      </div>

      {/* Footer Info & Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5" title="Date Applied">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium">{formatDate(application.applyDate)}</span>
          </div>

          {application.deadline && (
            <div
              className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md ${
                isOverdue
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900'
                  : isToday || isTomorrow
                  ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900 animate-pulse'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
              title={`Deadline: ${formatDate(application.deadline)}`}
            >
              {isOverdue ? (
                <AlertTriangle className="w-3 h-3 text-rose-500" />
              ) : (
                <Clock className="w-3 h-3" />
              )}
              <span>{deadlineInfo.label}</span>
            </div>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center justify-between pt-1">
          {application.jobUrl ? (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 hover:underline p-1 -ml-1 rounded focus-visible:ring-2 focus-visible:ring-brand-500"
              aria-label={`Open job posting for ${application.company}`}
            >
              <span>Job Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="text-xs text-slate-400 italic">No job link</span>
          )}

          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onView(application)}
              aria-label={`View details for ${application.company}`}
              title="View details"
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(application)}
              aria-label={`Edit ${application.company} application`}
              title="Edit application"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Edit2 className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(application)}
              aria-label={`Delete ${application.company} application`}
              title="Delete application"
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
