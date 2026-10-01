import { Application } from '../types/application';
import { SAMPLE_APPLICATIONS } from '../data/sampleApplications';

const STORAGE_KEY = 'applytrack_applications_data_v1';

/**
 * Loads stored applications from localStorage.
 * If no data exists, initializes localStorage with realistic sample applications.
 */
export function getStoredApplications(): Application[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // First visit: populate with sample applications
      saveApplications(SAMPLE_APPLICATIONS);
      return SAMPLE_APPLICATIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return SAMPLE_APPLICATIONS;
  } catch (err) {
    console.error('Failed to parse applications from localStorage:', err);
    return SAMPLE_APPLICATIONS;
  }
}

/**
 * Saves the applications array to localStorage.
 */
export function saveApplications(applications: Application[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch (err) {
    console.error('Failed to save applications to localStorage:', err);
  }
}

/**
 * Resets storage back to default sample applications.
 */
export function resetToSampleApplications(): Application[] {
  saveApplications(SAMPLE_APPLICATIONS);
  return SAMPLE_APPLICATIONS;
}

/**
 * Clears all applications.
 */
export function clearAllApplications(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear applications:', err);
  }
}

/**
 * Exports applications to a downloadable JSON file.
 */
export function exportApplicationsJSON(applications: Application[]): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(applications, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `applytrack_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
