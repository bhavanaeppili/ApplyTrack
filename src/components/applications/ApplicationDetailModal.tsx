import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  ExternalLink,
  MapPin,
  DollarSign,
  FileText,
  Clock,
  Edit2,
  Trash2,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { Application } from '../../types/application';
import { StatusBadge } from './StatusBadge';
import { formatDate, getDeadlineInfo } from '../../utils/dateUtils';

interface ApplicationDetailModalProps {
  application: Application | null;
  onClose: () => void;
  onEdit: (app: Application) => void;
  onDelete: (app: Application) => void;
}

export const ApplicationDetailModal: React.FC<ApplicationDetailModalProps> = ({
  application,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!application) return null;

  const deadlineInfo = getDeadlineInfo(application.deadline);
  const isOverdue = deadlineInfo.status === 'passed';
  const isToday = deadlineInfo.status === 'today';
  const isTomorrow = deadlineInfo.status === 'tomorrow';

  const handleCopyLink = () => {
    if (!application.jobUrl) return;
    navigator.clipboard.writeText(application.jobUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden my-4 sm:my-8 animate-scaleIn flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-50 to-indigo-50 dark:from-brand-950/80 dark:to-slate-800 border border-brand-200/80 dark:border-brand-800 flex items-center justify-center text-brand-600 dark:text-brand-400 font-black text-xl shadow-xs flex-shrink-0">
              {application.company.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 id="detail-modal-title" className="text-xl font-bold text-slate-900 dark:text-white truncate">
                  {application.company}
                </h2>
                <StatusBadge status={application.status} size="sm" />
              </div>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                {application.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Details */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                <Calendar className="w-3.5 h-3.5 text-brand-500" />
                <span>Application Date</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatDate(application.applyDate)}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>Next Deadline</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatDate(application.deadline)}
                </span>
                {application.deadline && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md font-bold ${
                      isOverdue
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900'
                        : isToday || isTomorrow
                        ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900 animate-pulse'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900'
                    }`}
                  >
                    {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                    <span>{deadlineInfo.label}</span>
                  </span>
                )}
              </div>
            </div>

            {application.location && (
              <div className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  <span>Location</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {application.location}
                </p>
              </div>
            )}

            {application.salary && (
              <div className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Compensation</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {application.salary}
                </p>
              </div>
            )}
          </div>

          {/* Job URL Link */}
          {application.jobUrl && (
            <div className="p-4 rounded-2xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200/70 dark:border-brand-900/60 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5 overflow-hidden min-w-0">
                <ExternalLink className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-xs">
                  {application.jobUrl}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-1 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <span>Open Job Posting</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              <FileText className="w-3.5 h-3.5 text-indigo-500" />
              <span>Notes & Interview Strategy</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {application.notes ? (
                application.notes
              ) : (
                <span className="italic text-slate-400 dark:text-slate-500">
                  No notes recorded yet. Click 'Edit Application' to record recruiter details, interview rounds, and prep notes.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(application);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(application);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Application</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
