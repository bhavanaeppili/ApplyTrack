export type ApplicationStatus = 'Applied' | 'Assessment' | 'Interview' | 'Selected' | 'Rejected';

export interface Application {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  applyDate: string; // YYYY-MM-DD
  deadline?: string;  // YYYY-MM-DD
  jobUrl?: string;
  notes?: string;
  location?: string;
  salary?: string;
  createdAt: number;
  updatedAt: number;
}

export type SortField = 'applyDate' | 'deadline' | 'company' | 'role' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface ApplicationFilterState {
  search: string;
  status: ApplicationStatus | 'All';
  sortBy: SortField;
  sortOrder: SortOrder;
}

export interface DashboardMetrics {
  total: number;
  inProgress: number; // Applied + Assessment + Interview
  interview: number;
  selected: number;
  rejected: number;
  upcomingDeadlinesCount: number;
  statusCounts: Record<ApplicationStatus, number>;
}
