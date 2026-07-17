import React from 'react';
import type { Rappel } from '../../types/medicament.types';
import TrashIcon from '../ui/TrashIcon';

interface Props {
  rappel:    Rappel;
  onToggle?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const JOURS = ['', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const RappelCard: React.FC<Props> = ({ rappel, onToggle, onDelete }) => {
  const jours = rappel.jours_semaine?.split(',').map(j => JOURS[Number(j)]) ?? [];

  return (
    <div className={`rounded-xl border-2 p-4 transition-all
      ${rappel.est_actif
        ? 'border-blue-100 bg-white shadow-sm'
        : 'border-gray-100 bg-gray-50 opacity-60'}`}>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {/* Heure */}
          <div className="text-center bg-blue-600 text-white rounded-xl
                          px-3 py-2 min-w-[64px]">
            <p className="text-xl font-bold leading-none">{rappel.heure_rappel.slice(0,5)}</p>
          </div>
          {/* Infos */}
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {rappel.medicament_nom}
            </p>
            {rappel.dci && (
              <p className="text-xs text-gray-400">{rappel.dci}</p>
            )}
            {rappel.dosage && (
              <p className="text-xs text-blue-600 font-medium">{rappel.dosage}</p>
            )}
          </div>
        </div>

        {/* Toggle */}
        {onToggle && (
          <button
            onClick={() => onToggle(rappel.id)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full
              transition-colors focus:outline-none
              ${rappel.est_actif ? 'bg-blue-600' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white
              transition-transform shadow
              ${rappel.est_actif ? 'translate-x-6' : 'translate-x-1'}`}/>
          </button>
        )}
      </div>

      {/* Jours */}
      <div className="mt-3 flex gap-1 flex-wrap">
        {jours.map((j, i) => (
          <span key={i}
                className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
            {j}
          </span>
        ))}
      </div>

      {onDelete && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onDelete(rappel.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-red-400 bg-red-50
                       px-3 py-1.5 text-xs font-bold text-red-800 shadow-sm
                       hover:bg-red-100 hover:border-red-500 transition-colors"
          >
            <TrashIcon className="w-3.5 h-3.5 shrink-0" />
            Supprimer
          </button>
        </div>
      )}
    </div>
  );
};

export default RappelCard;