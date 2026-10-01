/**
 * Utility functions for date manipulation and formatting in ApplyTrack
 */

export function getTodayString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  // Split manually to avoid UTC offset shifting the day
  const [year, month, day] = dateString.split('-').map(Number);
  if (!year || !month || !day) return dateString;

  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface DeadlineInfo {
  status: 'passed' | 'today' | 'tomorrow' | 'upcoming' | 'far' | 'none';
  label: string;
  diffDays: number;
}

export function getDeadlineInfo(deadlineString?: string): DeadlineInfo {
  if (!deadlineString) {
    return { status: 'none', label: 'No deadline', diffDays: Infinity };
  }

  const [dYear, dMonth, dDay] = deadlineString.split('-').map(Number);
  if (!dYear || !dMonth || !dDay) {
    return { status: 'none', label: 'Invalid date', diffDays: Infinity };
  }

  const deadline = new Date(dYear, dMonth - 1, dDay);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffTime = deadline.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    return {
      status: 'passed',
      label: absDays === 1 ? 'Passed 1 day ago' : `Passed ${absDays} days ago`,
      diffDays,
    };
  }

  if (diffDays === 0) {
    return { status: 'today', label: 'Due Today!', diffDays: 0 };
  }

  if (diffDays === 1) {
    return { status: 'tomorrow', label: 'Due Tomorrow', diffDays: 1 };
  }

  if (diffDays <= 7) {
    return { status: 'upcoming', label: `In ${diffDays} days`, diffDays };
  }

  return { status: 'far', label: `In ${diffDays} days`, diffDays };
}

export function isUpcomingDeadline(deadlineString?: string): boolean {
  if (!deadlineString) return false;
  const info = getDeadlineInfo(deadlineString);
  // Consider upcoming if due between today and next 30 days
  return info.diffDays >= 0 && info.diffDays <= 30;
}
