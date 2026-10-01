import React from 'react';
import {
  GraduationCap,
  Plus,
  LayoutDashboard,
  Layers,
  Sun,
  Moon,
  RotateCcw,
  Download,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface NavbarProps {
  activeView: 'dashboard' | 'applications';
  onNavigate: (view: 'dashboard' | 'applications') => void;
  onOpenAddModal: () => void;
  applicationsCount: number;
  onResetData: () => void;
  onExportData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onOpenAddModal,
  applicationsCount,
  onResetData,
  onExportData,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-2xs">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight leading-none flex items-center gap-0.5">
              Apply<span className="text-brand-600 dark:text-brand-400">Track</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-brand-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>

          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 rounded-xl shadow-xs active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 px-3 py-1.5 flex items-center justify-around shadow-lg"
      >
        <button
          onClick={() => onNavigate('dashboard')}
          aria-current={activeView === 'dashboard' ? 'page' : undefined}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl text-[11px] font-bold transition-all relative ${
            activeView === 'dashboard'
              ? 'text-brand-600 dark:text-brand-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          } active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-500`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Dashboard</span>
          {activeView === 'dashboard' && (
            <span className="w-4 h-1 bg-brand-600 dark:bg-brand-400 rounded-full" />
          )}
        </button>

        <button
          onClick={() => onNavigate('applications')}
          aria-current={activeView === 'applications' ? 'page' : undefined}
          className={`relative flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl text-[11px] font-bold transition-all ${
            activeView === 'applications'
              ? 'text-brand-600 dark:text-brand-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          } active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-500`}
        >
          <div className="relative">
            <Layers className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-2.5 bg-brand-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-extrabold shadow-2xs">
              {applicationsCount}
            </span>
          </div>
          <span>Applications</span>
          {activeView === 'applications' && (
            <span className="w-4 h-1 bg-brand-600 dark:bg-brand-400 rounded-full" />
          )}
        </button>

        <button
          onClick={onResetData}
          className="flex flex-col items-center gap-1 py-1.5 px-2.5 rounded-xl text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-500"
          title="Reset to realistic sample data"
          aria-label="Reset sample data"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Reset</span>
        </button>

        <button
          onClick={onExportData}
          className="flex flex-col items-center gap-1 py-1.5 px-2.5 rounded-xl text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-500"
          title="Export backup as JSON file"
          aria-label="Export backup as JSON"
        >
          <Download className="w-5 h-5" />
          <span>Backup</span>
        </button>
      </nav>
    </>
  );
};
