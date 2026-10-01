import React from 'react';
import {
  Briefcase,
  Clock,
  XCircle,
  Calendar,
  PlusCircle,
  Sparkles,
  Award,
  Layers,
} from 'lucide-react';
import { Application, ApplicationStatus, DashboardMetrics } from '../../types/application';
import { StatCard } from '../dashboard/StatCard';
import { StatusDistribution } from '../dashboard/StatusDistribution';
import { UpcomingDeadlines } from '../dashboard/UpcomingDeadlines';
import { RecentApplications } from '../dashboard/RecentApplications';

interface DashboardViewProps {
  applications: Application[];
  metrics: DashboardMetrics;
  onViewApplication: (app: Application) => void;
  onOpenAddModal: () => void;
  onNavigateToApplications: () => void;
  onFilterByStatus: (status: ApplicationStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  applications,
  metrics,
  onViewApplication,
  onOpenAddModal,
  onNavigateToApplications,
  onFilterByStatus,
}) => {
  const getPercentage = (count: number) => {
    if (metrics.total === 0) return 0;
    return Math.round((count / metrics.total) * 100);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-24 lg:pb-12">
      {/* Top Welcome SaaS Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-brand-500/10 border border-brand-500/20">
        {/* Subtle decorative circles */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-16 w-80 h-80 rounded-full bg-brand-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-md border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Internship & Career Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
              Welcome to ApplyTrack
            </h1>
            <p className="text-brand-100 text-sm sm:text-base leading-relaxed">
              Tracking <span className="font-bold text-white underline decoration-brand-300 underline-offset-4">{metrics.total} opportunities</span>. Stay ahead of deadlines, prepare for interview rounds, and land your dream offer.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onOpenAddModal}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-brand-700 hover:text-brand-800 font-bold text-sm shadow-lg hover:bg-brand-50 active:scale-[0.98] transition-all focus-visible:ring-2 focus-visible:ring-white"
            >
              <PlusCircle className="w-4 h-4 text-brand-600" />
              <span>Add Application</span>
            </button>
            <button
              onClick={onNavigateToApplications}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm backdrop-blur-md border border-white/15 active:scale-[0.98] transition-all focus-visible:ring-2 focus-visible:ring-white"
            >
              <Layers className="w-4 h-4" />
              <span>View All</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Counter Cards Grid */}
      <section aria-label="Key Statistics">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Overview Metrics
          </h2>
          <span className="text-xs text-slate-400">Real-time sync</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <StatCard
            label="Total"
            value={metrics.total}
            subtitle="All tracked roles"
            icon={Briefcase}
            colorScheme="brand"
            onClick={onNavigateToApplications}
          />
          <StatCard
            label="In Progress"
            value={metrics.inProgress}
            subtitle="Active pipeline"
            icon={Clock}
            colorScheme="blue"
            percentage={getPercentage(metrics.inProgress)}
            onClick={onNavigateToApplications}
          />
          <StatCard
            label="Interviews"
            value={metrics.interview}
            subtitle="Rounds scheduled"
            icon={Calendar}
            colorScheme="amber"
            percentage={getPercentage(metrics.interview)}
            onClick={() => {
              onFilterByStatus('Interview');
              onNavigateToApplications();
            }}
          />
          <StatCard
            label="Offers"
            value={metrics.selected}
            subtitle="Selected / Offer"
            icon={Award}
            colorScheme="emerald"
            percentage={getPercentage(metrics.selected)}
            onClick={() => {
              onFilterByStatus('Selected');
              onNavigateToApplications();
            }}
          />
          <StatCard
            label="Rejected"
            value={metrics.rejected}
            subtitle="Opportunities"
            icon={XCircle}
            colorScheme="rose"
            percentage={getPercentage(metrics.rejected)}
            onClick={() => {
              onFilterByStatus('Rejected');
              onNavigateToApplications();
            }}
          />
          <StatCard
            label="Deadlines"
            value={metrics.upcomingDeadlinesCount}
            subtitle="Next 30 days"
            icon={Clock}
            colorScheme="purple"
            onClick={onNavigateToApplications}
          />
        </div>
      </section>

      {/* Application Status Pipeline Funnel */}
      <section aria-label="Application Funnel">
        <StatusDistribution
          statusCounts={metrics.statusCounts}
          total={metrics.total}
          onFilterByStatus={(status) => {
            onFilterByStatus(status);
            onNavigateToApplications();
          }}
        />
      </section>

      {/* Two Column Section: Upcoming Deadlines & Recent Applications */}
      <section aria-label="Deadlines and Recents" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingDeadlines
          applications={applications}
          onView={onViewApplication}
          onGoToApplications={onNavigateToApplications}
        />
        <RecentApplications
          applications={applications}
          onView={onViewApplication}
          onGoToApplications={onNavigateToApplications}
          onAddNew={onOpenAddModal}
        />
      </section>
    </div>
  );
};
