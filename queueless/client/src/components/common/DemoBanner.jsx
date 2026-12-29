import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { FlaskConical } from 'lucide-react';

export const DemoBanner = () => {
  const { demoMode } = useAuth();
  if (!demoMode) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200/80 text-amber-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
          <FlaskConical className="w-4 h-4 text-amber-600 shrink-0" />
          Demo Mode Active
        </span>
        <span className="text-amber-800/90">
          Database credentials are not configured. Showing sample clinic &amp; queue data — bookings and edits live in memory only and reset on server restart.
        </span>
      </div>
    </div>
  );
};

export default DemoBanner;
