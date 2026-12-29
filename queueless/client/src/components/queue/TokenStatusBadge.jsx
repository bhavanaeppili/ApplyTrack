import React from 'react';
import { getStatusMeta } from '../../utils/formatters';

export const TokenStatusBadge = ({ status, size = 'md' }) => {
  const meta = getStatusMeta(status);
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${pad} ${meta.bg} ${meta.text} ${meta.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
};

export default TokenStatusBadge;
