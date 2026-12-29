import React from 'react';

const COLOR_MAP = {
  navy: 'bg-navy-900 text-white',
  teal: 'bg-teal-50 text-teal-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  blue: 'bg-blue-50 text-blue-700',
};

export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'teal', badge }) => {
  return (
    <div className="card-surface p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="text-3xl font-extrabold text-navy-900 mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              COLOR_MAP[accent] || COLOR_MAP.teal
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(subtitle || badge) && (
        <div className="flex items-center justify-between gap-2 mt-3.5 pt-3 border-t border-slate-100">
          {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
          {badge}
        </div>
      )}
    </div>
  );
};

export default StatCard;
