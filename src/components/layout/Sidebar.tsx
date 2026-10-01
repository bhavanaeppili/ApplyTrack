import React from 'react';
import {
  LayoutDashboard,
  Layers,
  PlusCircle,
  Sun,
  Moon,
  Sparkles,
  Download,
  RotateCcw,
  GraduationCap,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface SidebarProps {
  activeView: 'dashboard' | 'applications';
  onNavigate: (view: 'dashboard' | 'applications') => void;
  onOpenAddModal: () => void;
  applicationsCount: number;
  onResetData: () => void;
  onExportData: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  onOpenAddModal,
  applicationsCount,
  onResetData,
  onExportData,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 p-5 select-none shrink-0 h-screen sticky top-0 justify-between">
      {/* Top Logo & Navigation */}
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none flex items-center gap-0.5">
              Apply<span className="text-brand-600 dark:text-brand-400">Track</span>
            </h1>
            <span className="inline-block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
              Student Edition
            </span>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={onOpenAddModal}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-md shadow-brand-500/20 active:scale-[0.98] transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Application</span>
        </button>

        {/* Navigation Items */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          <button
            onClick={() => onNavigate('dashboard')}
            aria-current={activeView === 'dashboard' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all relative ${
              activeView === 'dashboard'
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-semibold'
            } focus-visible:ring-2 focus-visible:ring-brand-500`}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard
                className={`w-4 h-4 ${
                  activeView === 'dashboard'
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span>Dashboard</span>
            </div>
            {activeView === 'dashboard' && (
              <span className="w-1.5 h-4 bg-brand-600 dark:bg-brand-400 rounded-full" />
            )}
          </button>

          <button
            onClick={() => onNavigate('applications')}
            aria-current={activeView === 'applications' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all relative ${
              activeView === 'applications'
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-semibold'
            } focus-visible:ring-2 focus-visible:ring-brand-500`}
          >
            <div className="flex items-center gap-3">
              <Layers
                className={`w-4 h-4 ${
                  activeView === 'applications'
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span>Applications</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
                  activeView === 'applications'
                    ? 'bg-brand-600 text-white dark:bg-brand-500'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {applicationsCount}
              </span>
              {activeView === 'applications' && (
                <span className="w-1.5 h-4 bg-brand-600 dark:bg-brand-400 rounded-full" />
              )}
            </div>
          </button>
        </nav>
      </div>

      {/* Bottom Controls: Theme, Sample Data & Export */}
      <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
        {/* Theme Mode Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <div className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-brand-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <span className="text-[10px] uppercase font-extrabold text-slate-400 px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
            {theme}
          </span>
        </button>

        {/* Data Tools */}
        <div className="space-y-1">
          <button
            onClick={onExportData}
            title="Download JSON backup of your tracked applications"
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup (JSON)</span>
          </button>
          <button
            onClick={onResetData}
            title="Reset data to sample college applications"
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>

        {/* Student Encouragement Tag */}
        <div className="p-3 rounded-2xl bg-gradient-to-br from-brand-50/70 to-indigo-50/70 dark:from-slate-800/80 dark:to-slate-800/40 border border-brand-100/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
          <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            <span>Internship Tip</span>
          </p>
          <p className="mt-1 leading-snug">
            Follow up within 5 business days after each interview round.
          </p>
        </div>
      </div>
    </aside>
  );
};
