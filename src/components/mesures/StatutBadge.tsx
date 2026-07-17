import React from 'react';
import type { StatutTension } from '../../types/mesure.types';

const config: Record<StatutTension, { label: string; classes: string }> = {
  normal:           { label: 'Normal',               classes: 'bg-green-100 text-green-800' },
  pre_hypertension: { label: 'Pré-hypertension',     classes: 'bg-yellow-100 text-yellow-800' },
  hypertension_1:   { label: 'HTA stade 1',          classes: 'bg-orange-100 text-orange-800' },
  hypertension_2:   { label: 'HTA stade 2',          classes: 'bg-red-100 text-red-800' },
  crise:            { label: 'Crise hypertensive',   classes: 'bg-red-100 text-red-800' },
};

interface Props { statut: StatutTension; size?: 'sm' | 'md'; }

const StatutBadge: React.FC<Props> = ({ statut, size = 'md' }) => {
  const c = config[statut] ?? { label: statut, classes: 'bg-gray-100 text-gray-800' };
  return (
    <span className={`
      inline-flex items-center rounded-full font-medium
      ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}
      ${c.classes}
    `}>
      {c.label}
    </span>
  );
};

export default StatutBadge;