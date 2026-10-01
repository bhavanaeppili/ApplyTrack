import React, { useRef, useEffect } from 'react';
import { Search, ArrowUpDown, LayoutGrid, Table, X } from 'lucide-react';
import { ApplicationStatus, SortField, SortOrder } from '../../types/application';

interface ApplicationFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: ApplicationStatus | 'All';
  onStatusFilterChange: (status: ApplicationStatus | 'All') => void;
  sortBy: SortField;
  onSortByChange: (field: SortField) => void;
  sortOrder: SortOrder;
  onToggleSortOrder: () => void;
  viewMode: 'table' | 'cards';
  onViewModeChange: (mode: 'table' | 'cards') => void;
  statusCounts: Record<ApplicationStatus | 'All', number>;
  onClearFilters: () => void;
}

const STATUS_TABS: (ApplicationStatus | 'All')[] = [
  'All',
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

export const ApplicationFilters: React.FC<ApplicationFiltersProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onToggleSortOrder,
  viewMode,
  onViewModeChange,
  statusCounts,
  onClearFilters,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'All';

  // Global keydown '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-4">
      {/* Top bar: Search input + View Mode switcher + Sort selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search company, role, location, notes... (Press '/' to focus)"
            className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200/90 dark:border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder:text-slate-400"
          />
          {search ? (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Clear search input"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="hidden sm:inline-block absolute right-3 top-2.5 text-[11px] font-bold text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 select-none">
              /
            </span>
          )}
        </div>

        {/* Sort & View Controls */}
        <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 rounded-xl px-3 py-1.5 shadow-2xs">
            <label htmlFor="sort-select" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as SortField)}
              className="text-xs font-bold bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="applyDate">Applied Date</option>
              <option value="deadline">Deadline</option>
              <option value="company">Company</option>
              <option value="role">Role</option>
              <option value="status">Status</option>
            </select>
            <button
              type="button"
              onClick={onToggleSortOrder}
              aria-label={`Sort ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
              title={`Sorting ${sortOrder === 'asc' ? 'Ascending' : 'Descending'} (Click to toggle)`}
              className="p-1 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 rounded-md hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors ml-0.5"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Table vs Cards Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              aria-label="Table view"
              title="Table View"
              className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              aria-label="Cards view"
              title="Cards View"
              className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs / Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar select-none pt-1">
        {STATUS_TABS.map((tab) => {
          const isSelected = statusFilter === tab;
          const count = statusCounts[tab] || 0;

          return (
            <button
              key={tab}
              onClick={() => onStatusFilterChange(tab)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all duration-150 flex items-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-500 ${
                isSelected
                  ? 'bg-brand-600 text-white dark:bg-brand-500 shadow-sm shadow-brand-500/20 ring-1 ring-brand-600 dark:ring-brand-500'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300'
              }`}
            >
              <span>{tab === 'Selected' ? 'Selected / Offer' : tab}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  isSelected
                    ? 'bg-white/25 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs text-rose-500 hover:text-rose-600 dark:text-rose-400 font-semibold px-2 py-1 flex items-center gap-1 ml-auto whitespace-nowrap hover:underline transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
