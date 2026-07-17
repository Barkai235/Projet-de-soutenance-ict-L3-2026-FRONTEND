import React from 'react';
import type { Ordonnance } from '../../types/medicament.types';
import { format }     from 'date-fns';
import { fr }         from 'date-fns/locale';

interface Props {
  ordonnance: Ordonnance;
  onDetail?:  (id: number) => void;
}

const statutStyles: Record<string, string> = {
  active:  'bg-green-100 text-green-800',
  expiree: 'bg-gray-100 text-gray-600',
  annulee: 'bg-red-100 text-red-700',
};

const OrdonnanceCard: React.FC<Props> = ({ ordonnance, onDetail }) => {
  const dateEmission = format(
    new Date(ordonnance.date_emission), 'dd MMM yyyy', { locale: fr }
  );

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5
                    hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-gray-900">
            Ordonnance du {dateEmission}
          </p>
          {ordonnance.medecin_nom && (
            <p className="text-sm text-gray-500 mt-1">
              Dr. {ordonnance.medecin_prenom} {ordonnance.medecin_nom}
            </p>
          )}
          {ordonnance.patient_nom && (
            <p className="text-sm text-gray-500 mt-1">
              Patient : {ordonnance.patient_prenom} {ordonnance.patient_nom}
            </p>
          )}
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium
          ${statutStyles[ordonnance.statut] ?? 'bg-gray-100 text-gray-600'}`}>
          {ordonnance.statut}
        </span>
      </div>

      {ordonnance.lignes && (
        <div className="mt-3 space-y-1">
          {ordonnance.lignes.slice(0, 3).map((l, i) => (
            <p key={i} className="text-xs text-gray-600">
              • {l.medicament_nom ?? `Médicament #${l.medicament_id}`}
              {l.dose && ` — ${l.dose}`}
            </p>
          ))}
          {ordonnance.lignes.length > 3 && (
            <p className="text-xs text-gray-400">
              +{ordonnance.lignes.length - 3} autre(s)...
            </p>
          )}
        </div>
      )}

      {onDetail && (
        <button onClick={() => onDetail(ordonnance.id)}
                className="mt-3 text-sm text-blue-600 hover:underline font-medium">
          Voir le détail →
        </button>
      )}
    </div>
  );
};

export default OrdonnanceCard;