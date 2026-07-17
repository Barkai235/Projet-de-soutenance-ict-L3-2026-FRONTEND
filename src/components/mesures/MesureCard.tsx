import React from 'react';
import type { Mesure } from '../../types/mesure.types';
import StatutBadge from './StatutBadge';
import TrashIcon   from '../ui/TrashIcon';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

interface Props {
  mesure:     Mesure;
  onDelete?:  (id: number) => void;
  onDetail?:  (id: number) => void;
}

const MesureCard: React.FC<Props> = ({ mesure, onDelete, onDetail }) => {
  const date = format(new Date(mesure.date_mesure), 'dd MMM yyyy • HH:mm', { locale: fr });

  const couleurSys =
    mesure.systolique >= 180 ? 'text-red-800' :
    mesure.systolique >= 160 ? 'text-red-600' :
    mesure.systolique >= 140 ? 'text-orange-500' :
    mesure.systolique >= 120 ? 'text-yellow-600' :
    'text-green-600';

  return (
    <div className="bg-white rounded-xl border border-emerald-100/80 shadow-sm
                    hover:shadow-md hover:border-emerald-200/90 transition-shadow p-5">
      <div className="flex items-start justify-between">
        {/* Valeurs */}
        <div>
          <div className="flex items-baseline gap-1">
            <span className={`text-4xl font-bold ${couleurSys}`}>
              {mesure.systolique}
            </span>
            <span className="text-2xl font-semibold text-gray-400">/</span>
            <span className="text-2xl font-semibold text-gray-600">
              {mesure.diastolique}
            </span>
            <span className="text-sm text-gray-400 ml-1">mmHg</span>
          </div>
          {mesure.pouls && (
            <p className="text-sm text-gray-500 mt-1">
              ❤️ {mesure.pouls} bpm
            </p>
          )}
        </div>

        {/* Badge statut */}
        <StatutBadge statut={mesure.statut} />
      </div>

      {/* Métadonnées */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
        <span>🗓 {date}</span>
        <span>💪 Bras {mesure.bras}</span>
        <span>🪑 {mesure.position}</span>
        <span>📋 {mesure.contexte}</span>
        <span>📱 {mesure.source}</span>
      </div>

      {mesure.note && (
        <p className="mt-3 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 italic">
          "{mesure.note}"
        </p>
      )}

      {/* Actions */}
      <div className="mt-4 flex gap-2 justify-end">
        {onDetail && (
          <button
            onClick={() => onDetail(mesure.id)}
            className="text-xs text-emerald-700 hover:text-emerald-900 hover:underline font-medium"
          >
            Voir détail
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(mesure.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-red-400 bg-red-50
                       px-2.5 py-1.5 text-xs font-bold text-red-800 shadow-sm
                       hover:bg-red-100 hover:border-red-500 transition-colors"
          >
            <TrashIcon className="w-3.5 h-3.5 shrink-0" />
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
};

export default MesureCard;