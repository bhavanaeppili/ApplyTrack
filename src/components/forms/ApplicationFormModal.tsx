import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  Briefcase,
  Calendar,
  Link as LinkIcon,
  DollarSign,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Application, ApplicationStatus } from '../../types/application';
import { getTodayString } from '../../utils/dateUtils';

interface ApplicationFormModalProps {
  isOpen: boolean;
  initialData?: Application | null;
  onClose: () => void;
  onSubmit: (appData: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'Applied', label: 'Applied' },
  { value: 'Assessment', label: 'Assessment / OA' },
  { value: 'Interview', label: 'Interview Scheduled' },
  { value: 'Selected', label: 'Selected / Offer Received' },
  { value: 'Rejected', label: 'Rejected / Archived' },
];

export const ApplicationFormModal: React.FC<ApplicationFormModalProps> = ({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}) => {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Applied');
  const [applyDate, setApplyDate] = useState(getTodayString());
  const [deadline, setDeadline] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [notes, setNotes] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      setCompany(initialData.company);
      setRole(initialData.role);
      setStatus(initialData.status);
      setApplyDate(initialData.applyDate || getTodayString());
      setDeadline(initialData.deadline || '');
      setJobUrl(initialData.jobUrl || '');
      setLocation(initialData.location || '');
      setSalary(initialData.salary || '');
      setNotes(initialData.notes || '');
    } else {
      setCompany('');
      setRole('');
      setStatus('Applied');
      setApplyDate(getTodayString());
      setDeadline('');
      setJobUrl('');
      setLocation('');
      setSalary('');
      setNotes('');
    }
    setErrors({});
  }, [initialData, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!company.trim()) {
      newErrors.company = 'Company name is required';
    }
    if (!role.trim()) {
      newErrors.role = 'Role / Position is required';
    }
    if (!applyDate) {
      newErrors.applyDate = 'Application date is required';
    }
    if (!status) {
      newErrors.status = 'Status is required';
    }
    if (jobUrl.trim()) {
      try {
        const urlToCheck = jobUrl.startsWith('http') ? jobUrl : `https://${jobUrl}`;
        new URL(urlToCheck);
      } catch {
        newErrors.jobUrl = 'Please enter a valid web link (e.g. https://company.com/job)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    let normalizedUrl = jobUrl.trim();
    if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    onSubmit({
      company: company.trim(),
      role: role.trim(),
      status,
      applyDate,
      deadline: deadline ? deadline : undefined,
      jobUrl: normalizedUrl || undefined,
      location: location.trim() || undefined,
      salary: salary.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden my-4 sm:my-8 flex flex-col max-h-[92vh] animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h2 id="modal-title" className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {initialData ? 'Edit Application' : 'Add New Application'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {initialData
                ? 'Update company details, interview stage, or notes'
                : 'Track a new internship, co-op, or full-time opportunity'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Section: Core Information */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Position Details
              </span>
              <span className="text-[11px] text-slate-400">
                <span className="text-rose-500 font-bold">*</span> Required fields
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Company */}
              <div>
                <label
                  htmlFor="company-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="company-input"
                    type="text"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      if (errors.company) setErrors((prev) => ({ ...prev, company: '' }));
                    }}
                    placeholder="e.g. Google, Stripe, Microsoft"
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border ${
                      errors.company
                        ? 'border-rose-400 dark:border-rose-500 focus:ring-rose-400'
                        : 'border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400'
                    } focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all`}
                  />
                </div>
                {errors.company && (
                  <p className="mt-1.5 text-xs text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.company}</span>
                  </p>
                )}
              </div>

              {/* Role */}
              <div>
                <label
                  htmlFor="role-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Role / Position <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="role-input"
                    type="text"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      if (errors.role) setErrors((prev) => ({ ...prev, role: '' }));
                    }}
                    placeholder="e.g. Software Engineering Intern"
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border ${
                      errors.role
                        ? 'border-rose-400 dark:border-rose-500 focus:ring-rose-400'
                        : 'border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400'
                    } focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all`}
                  />
                </div>
                {errors.role && (
                  <p className="mt-1.5 text-xs text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.role}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section: Status & Dates */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Stage & Schedule
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Status */}
              <div>
                <label
                  htmlFor="status-select"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Application Status <span className="text-rose-500">*</span>
                </label>
                <select
                  id="status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all cursor-pointer font-medium"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Application Date */}
              <div>
                <label
                  htmlFor="apply-date-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Application Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="apply-date-input"
                    type="date"
                    value={applyDate}
                    onChange={(e) => {
                      setApplyDate(e.target.value);
                      if (errors.applyDate) setErrors((prev) => ({ ...prev, applyDate: '' }));
                    }}
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border ${
                      errors.applyDate
                        ? 'border-rose-400 dark:border-rose-500 focus:ring-rose-400'
                        : 'border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400'
                    } focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all`}
                  />
                </div>
                {errors.applyDate && (
                  <p className="mt-1.5 text-xs text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.applyDate}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Deadline */}
              <div>
                <label
                  htmlFor="deadline-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Next Deadline / Interview Date <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="deadline-input"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all"
                  />
                </div>
              </div>

              {/* Job URL */}
              <div>
                <label
                  htmlFor="job-url-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Job Posting URL <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="job-url-input"
                    type="text"
                    value={jobUrl}
                    onChange={(e) => {
                      setJobUrl(e.target.value);
                      if (errors.jobUrl) setErrors((prev) => ({ ...prev, jobUrl: '' }));
                    }}
                    placeholder="https://careers.google.com/jobs/..."
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border ${
                      errors.jobUrl
                        ? 'border-rose-400 dark:border-rose-500 focus:ring-rose-400'
                        : 'border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400'
                    } focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all`}
                  />
                </div>
                {errors.jobUrl && (
                  <p className="mt-1.5 text-xs text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.jobUrl}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section: Location & Salary */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Additional Details
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Location */}
              <div>
                <label
                  htmlFor="location-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Location <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="location-input"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. San Francisco, CA / Remote"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all"
                  />
                </div>
              </div>

              {/* Salary */}
              <div>
                <label
                  htmlFor="salary-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Salary / Hourly Rate <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="salary-input"
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $55/hr or $9,000/mo"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="notes-input"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Notes & Interview Strategy <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <textarea
                  id="notes-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Record recruiter contacts, referral info, interview stage details, or OA practice topics..."
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:border-brand-500 dark:focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Sticky/Fixed Form Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 sticky bottom-0 bg-white/95 dark:bg-slate-900/95 py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-md shadow-brand-500/20 active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{initialData ? 'Save Changes' : 'Add Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
