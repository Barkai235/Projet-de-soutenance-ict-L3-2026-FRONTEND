import React from 'react';
import type { Medicament } from '../../types/medicament.types';

interface Props {
  medicament: Medicament;
  onSelect?:  (med: Medicament) => void;
  selected?:  boolean;
}

const MedicamentCard: React.FC<Props> = ({ medicament, onSelect, selected }) => (
  <div
    onClick={() => onSelect?.(medicament)}
    className={`
      rounded-xl border-2 p-4 cursor-pointer transition-all
      ${selected
        ? 'border-blue-500 bg-blue-50'
        : 'border-gray-100 bg-white hover:border-blue-200 hover:shadow-sm'}
    `}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="font-semibold text-gray-900 text-sm">{medicament.nom}</p>
        {medicament.dci && (
          <p className="text-xs text-gray-400 mt-0.5">{medicament.dci}</p>
        )}
      </div>
      {selected && (
        <span className="text-blue-500 text-lg">✓</span>
      )}
    </div>
    <div className="mt-2 flex gap-2 flex-wrap">
      {medicament.classe && (
        <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
          {medicament.classe}
        </span>
      )}
      {medicament.forme && (
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
          {medicament.forme}
        </span>
      )}
      {medicament.dosage && (
        <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full">
          {medicament.dosage}
        </span>
      )}
    </div>
  </div>
);

export default MedicamentCard;