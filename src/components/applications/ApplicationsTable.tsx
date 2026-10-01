import React from 'react';
import {
  ExternalLink,
  Edit2,
  Trash2,
  Eye,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { Application } from '../../types/application';
import { StatusBadge } from './StatusBadge';
import { formatDate, getDeadlineInfo } from '../../utils/dateUtils';

interface ApplicationsTableProps {
  applications: Application[];
  onView: (app: Application) => void;
  onEdit: (app: Application) => void;
  onDelete: (app: Application) => void;
}

export const ApplicationsTable: React.FC<ApplicationsTableProps> = ({
  applications,
  onView,
  onEdit,
  onDelete,
}) => {
  if (applications.length === 0) {
    return null;
  }

  return (
    <div className="w-full overflow-x-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm">
      <table className="w-full text-left border-collapse min-w-[760px]">
        <thead>
          <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <th scope="col" className="py-3.5 px-4 font-extrabold">Company</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold">Role & Compensation</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold">Status</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold">Applied Date</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold">Next Deadline</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold text-center">Posting</th>
            <th scope="col" className="py-3.5 px-4 font-extrabold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
          {applications.map((app) => {
            const deadlineInfo = getDeadlineInfo(app.deadline);
            const isOverdue = deadlineInfo.status === 'passed';
            const isToday = deadlineInfo.status === 'today';
            const isTomorrow = deadlineInfo.status === 'tomorrow';

            return (
              <tr
                key={app.id}
                onClick={() => onView(app)}
                tabIndex={0}
                role="row"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onView(app);
                  }
                }}
                className="group hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-slate-50 dark:focus-visible:bg-slate-800/60"
              >
                {/* Company */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-50 to-indigo-50 dark:from-brand-950/80 dark:to-slate-800 border border-brand-100 dark:border-brand-900/60 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm flex-shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                      {app.company.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                        {app.company}
                      </p>
                      {app.location && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                          {app.location}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Role & Compensation */}
                <td className="py-4 px-4">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {app.role}
                  </p>
                  {app.salary && (
                    <span className="inline-block mt-0.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      {app.salary}
                    </span>
                  )}
                </td>

                {/* Status */}
                <td className="py-4 px-4 whitespace-nowrap">
                  <StatusBadge status={app.status} size="sm" />
                </td>

                {/* Applied Date */}
                <td className="py-4 px-4 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {formatDate(app.applyDate)}
                </td>

                {/* Deadline */}
                <td className="py-4 px-4 whitespace-nowrap">
                  {app.deadline ? (
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {formatDate(app.deadline)}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold rounded-md px-1.5 py-0.5 mt-0.5 ${
                          isOverdue
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900'
                            : isToday || isTomorrow
                            ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isOverdue ? (
                          <AlertTriangle className="w-3 h-3 text-rose-500" />
                        ) : (
                          <Clock className="w-2.5 h-2.5 text-slate-400" />
                        )}
                        <span>{deadlineInfo.label}</span>
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">None set</span>
                  )}
                </td>

                {/* Job Link */}
                <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                  {app.jobUrl ? (
                    <a
                      href={app.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 inline-flex text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                      aria-label={`Open job posting for ${app.company}`}
                      title="Open job link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="text-slate-300 dark:text-slate-700 text-xs">—</span>
                  )}
                </td>

                {/* Actions */}
                <td
                  className="py-4 px-4 text-right whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(app)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                      aria-label={`View details of ${app.company}`}
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(app)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                      aria-label={`Edit ${app.company} application`}
                      title="Edit application"
                    >
                      <Edit2 className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(app)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
                      aria-label={`Delete ${app.company} application`}
                      title="Delete application"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
