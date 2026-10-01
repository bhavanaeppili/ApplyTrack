import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Application, ApplicationStatus, DashboardMetrics } from './types/application';
import {
  getStoredApplications,
  saveApplications,
  resetToSampleApplications,
  exportApplicationsJSON,
} from './utils/storage';
import { isUpcomingDeadline } from './utils/dateUtils';
import { ThemeProvider } from './context/ThemeContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { DashboardView } from './components/views/DashboardView';
import { ApplicationsView } from './components/views/ApplicationsView';
import { ApplicationFormModal } from './components/forms/ApplicationFormModal';
import { ApplicationDetailModal } from './components/applications/ApplicationDetailModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { Toast, ToastMessage } from './components/common/Toast';

export const AppContent: React.FC = () => {
  // Master state for applications
  const [applications, setApplications] = useState<Application[]>(() => {
    return getStoredApplications();
  });

  // Navigation state
  const [activeView, setActiveView] = useState<'dashboard' | 'applications'>('dashboard');
  const [statusFilterForApps, setStatusFilterForApps] = useState<ApplicationStatus | 'All'>('All');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | null>(null);
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null);
  const [deletingApplication, setDeletingApplication] = useState<Application | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Save to localStorage whenever applications change
  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  // Compute dashboard calculations
  const metrics: DashboardMetrics = useMemo(() => {
    let inProgress = 0;
    let interview = 0;
    let selected = 0;
    let rejected = 0;
    let upcomingDeadlinesCount = 0;

    const statusCounts: Record<ApplicationStatus, number> = {
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };

    applications.forEach((app) => {
      // Status counting
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status]++;
      }

      if (app.status === 'Applied' || app.status === 'Assessment' || app.status === 'Interview') {
        inProgress++;
      }
      if (app.status === 'Interview') {
        interview++;
      }
      if (app.status === 'Selected') {
        selected++;
      }
      if (app.status === 'Rejected') {
        rejected++;
      }

      if (app.deadline && isUpcomingDeadline(app.deadline) && app.status !== 'Rejected') {
        upcomingDeadlinesCount++;
      }
    });

    return {
      total: applications.length,
      inProgress,
      interview,
      selected,
      rejected,
      upcomingDeadlinesCount,
      statusCounts,
    };
  }, [applications]);

  // Handlers
  const handleCreateApplication = (
    data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const newApp: Application = {
      ...data,
      id: 'app_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setApplications((prev) => [newApp, ...prev]);
    setIsAddModalOpen(false);
    addToast(`Added application for ${newApp.company}!`, 'success');
  };

  const handleUpdateApplication = (
    data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!editingApplication) return;

    setApplications((prev) =>
      prev.map((app) =>
        app.id === editingApplication.id
          ? {
              ...app,
              ...data,
              updatedAt: Date.now(),
            }
          : app
      )
    );

    // If also viewing this application, update the view modal
    if (viewingApplication && viewingApplication.id === editingApplication.id) {
      setViewingApplication({
        ...viewingApplication,
        ...data,
        updatedAt: Date.now(),
      });
    }

    setEditingApplication(null);
    addToast(`Updated application for ${data.company}`, 'success');
  };

  const handleConfirmDelete = () => {
    if (!deletingApplication) return;
    const company = deletingApplication.company;
    setApplications((prev) => prev.filter((a) => a.id !== deletingApplication.id));
    if (viewingApplication?.id === deletingApplication.id) {
      setViewingApplication(null);
    }
    setDeletingApplication(null);
    addToast(`Removed application for ${company}`, 'info');
  };

  const handleResetToSample = () => {
    const samples = resetToSampleApplications();
    setApplications(samples);
    setIsResetConfirmOpen(false);
    addToast('Restored sample applications data', 'info');
  };

  const handleExportData = () => {
    exportApplicationsJSON(applications);
    addToast('Downloaded JSON backup successfully', 'success');
  };

  const handleFilterFromDashboard = (status: ApplicationStatus) => {
    setStatusFilterForApps(status);
    setActiveView('applications');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row transition-colors duration-200">
      {/* Desktop Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'applications') setStatusFilterForApps('All');
          setActiveView(view);
        }}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        applicationsCount={applications.length}
        onResetData={() => setIsResetConfirmOpen(true)}
        onExportData={handleExportData}
      />

      {/* Mobile Top and Bottom Navigation */}
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'applications') setStatusFilterForApps('All');
          setActiveView(view);
        }}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        applicationsCount={applications.length}
        onResetData={() => setIsResetConfirmOpen(true)}
        onExportData={handleExportData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden min-w-0">
        {activeView === 'dashboard' ? (
          <DashboardView
            applications={applications}
            metrics={metrics}
            onViewApplication={(app) => setViewingApplication(app)}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onNavigateToApplications={() => {
              setStatusFilterForApps('All');
              setActiveView('applications');
            }}
            onFilterByStatus={handleFilterFromDashboard}
          />
        ) : (
          <ApplicationsView
            applications={applications}
            initialStatusFilter={statusFilterForApps}
            onViewApplication={(app) => setViewingApplication(app)}
            onEditApplication={(app) => setEditingApplication(app)}
            onDeleteApplication={(app) => setDeletingApplication(app)}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}
      </main>

      {/* Add Application Modal */}
      <ApplicationFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateApplication}
      />

      {/* Edit Application Modal */}
      <ApplicationFormModal
        isOpen={Boolean(editingApplication)}
        initialData={editingApplication}
        onClose={() => setEditingApplication(null)}
        onSubmit={handleUpdateApplication}
      />

      {/* Application Detail Modal */}
      <ApplicationDetailModal
        application={viewingApplication}
        onClose={() => setViewingApplication(null)}
        onEdit={(app) => {
          setViewingApplication(null);
          setEditingApplication(app);
        }}
        onDelete={(app) => {
          setViewingApplication(null);
          setDeletingApplication(app);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingApplication)}
        title="Delete Application?"
        message={`Are you sure you want to delete your application for ${deletingApplication?.role} at ${deletingApplication?.company}? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Keep"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingApplication(null)}
      />

      {/* Reset Sample Data Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        title="Reset to Sample Applications?"
        message="This will overwrite current tracked applications with the realistic sample dataset (Google, Stripe, Figma, Microsoft, etc.)."
        confirmText="Yes, Reset Data"
        cancelText="Cancel"
        isDanger={false}
        onConfirm={handleResetToSample}
        onCancel={() => setIsResetConfirmOpen(false)}
      />

      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;
