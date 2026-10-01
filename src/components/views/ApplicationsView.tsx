import React, { useState, useMemo } from 'react';
import { PlusCircle, SearchX, Briefcase, RotateCcw } from 'lucide-react';
import {
  Application,
  ApplicationStatus,
  SortField,
  SortOrder,
} from '../../types/application';
import { ApplicationFilters } from '../applications/ApplicationFilters';
import { ApplicationsTable } from '../applications/ApplicationsTable';
import { ApplicationCard } from '../applications/ApplicationCard';

interface ApplicationsViewProps {
  applications: Application[];
  initialStatusFilter?: ApplicationStatus | 'All';
  onViewApplication: (app: Application) => void;
  onEditApplication: (app: Application) => void;
  onDeleteApplication: (app: Application) => void;
  onOpenAddModal: () => void;
}

export const ApplicationsView: React.FC<ApplicationsViewProps> = ({
  applications,
  initialStatusFilter = 'All',
  onViewApplication,
  onEditApplication,
  onDeleteApplication,
  onOpenAddModal,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>(
    initialStatusFilter
  );
  const [sortBy, setSortBy] = useState<SortField>('applyDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Calculate status counts for filter badges
  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus | 'All', number> = {
      All: applications.length,
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };
    applications.forEach((app) => {
      if (counts[app.status] !== undefined) {
        counts[app.status]++;
      }
    });
    return counts;
  }, [applications]);

  // Filter and sort applications
  const filteredApplications = useMemo(() => {
    let result = applications.filter((app) => {
      // Status filter
      if (statusFilter !== 'All' && app.status !== statusFilter) {
        return false;
      }
      // Search filter (company, role, location, notes)
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchCompany = app.company.toLowerCase().includes(query);
        const matchRole = app.role.toLowerCase().includes(query);
        const matchLocation = app.location?.toLowerCase().includes(query);
        const matchNotes = app.notes?.toLowerCase().includes(query);
        return matchCompany || matchRole || matchLocation || matchNotes;
      }
      return true;
    });

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'applyDate':
          comparison = a.applyDate.localeCompare(b.applyDate);
          break;
        case 'deadline':
          if (!a.deadline && !b.deadline) comparison = 0;
          else if (!a.deadline) return 1;
          else if (!b.deadline) return -1;
          else comparison = a.deadline.localeCompare(b.deadline);
          break;
        case 'company':
          comparison = a.company.localeCompare(b.company);
          break;
        case 'role':
          comparison = a.role.localeCompare(b.role);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [applications, search, statusFilter, sortBy, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Job & Internship Applications
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800">
              {filteredApplications.length} {filteredApplications.length === 1 ? 'Role' : 'Roles'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your opportunities, interview schedules, and decision deadlines.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-semibold text-sm shadow-md shadow-brand-500/15 active:scale-95 transition-all flex-shrink-0 focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Filter and Search toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm">
        <ApplicationFilters
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortOrder={sortOrder}
          onToggleSortOrder={toggleSortOrder}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          statusCounts={statusCounts}
          onClearFilters={handleClearFilters}
        />
      </div>

      {/* Applications content list */}
      {filteredApplications.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm">
          {search || statusFilter !== 'All' ? (
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                <SearchX className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No matching applications found
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                We couldn't find any applications matching{' '}
                {search ? <span className="font-semibold text-slate-700 dark:text-slate-200">"{search}"</span> : 'your query'}{' '}
                {statusFilter !== 'All' && <span>with status <strong>{statusFilter}</strong></span>}.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 rounded-xl hover:bg-brand-100 dark:hover:bg-brand-900 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Search & Filters</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto shadow-inner">
                <Briefcase className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  No applications tracked yet
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Start adding the companies you've applied to. Track interview stages, assessments, and upcoming deadlines in one central hub.
                </p>
              </div>
              <button
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 rounded-xl shadow-md shadow-brand-500/20 active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Your First Application</span>
              </button>
            </div>
          )}
        </div>
      ) : viewMode === 'table' ? (
        <ApplicationsTable
          applications={filteredApplications}
          onView={onViewApplication}
          onEdit={onEditApplication}
          onDelete={onDeleteApplication}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredApplications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onView={onViewApplication}
              onEdit={onEditApplication}
              onDelete={onDeleteApplication}
            />
          ))}
        </div>
      )}
    </div>
  );
};
