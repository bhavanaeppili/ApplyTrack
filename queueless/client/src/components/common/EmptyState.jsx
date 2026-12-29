import React from 'react';

export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="card-surface p-10 flex flex-col items-center text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-navy-600 flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      {description && <p className="text-sm text-slate-500 max-w-md mt-1.5">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
