import React from 'react';
import type { PatientListe } from '../../types/dashboard.types';
import StatutBadge     from '../mesures/StatutBadge';
import type { StatutTension } from '../../types/mesure.types';

interface Props {
  patient:   PatientListe;
  onDetail?: (id: number) => void;
}

const risqueBadge: Record<string, string> = {
  faible:     'bg-green-100 text-green-700',
  modere:     'bg-yellow-100 text-yellow-700',
  eleve:      'bg-orange-100 text-orange-700',
  tres_eleve: 'bg-red-100 text-red-700',
};

const risqueIcon: Record<string, string> = {
  faible:     '🟢',
  modere:     '🟡',
  eleve:      '🟠',
  tres_eleve: '🔴',
};

const PatientRow: React.FC<Props> = ({ patient, onDetail }) => (
  <tr className="hover:bg-gray-50 transition-colors">

    {/* Patient */}
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center
                        justify-center text-xs font-bold flex-shrink-0">
          {patient.prenom?.[0]}{patient.nom?.[0]}
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-sm">
            {patient.prenom} {patient.nom}
          </p>
          <p className="text-xs text-gray-400">{patient.numero_dossier ?? '—'}</p>
        </div>
      </div>
    </td>

    {/* Risque */}
    <td className="px-4 py-3">
      <span className={`inline-flex items-center gap-1 text-xs font-semibold
        px-2.5 py-1 rounded-full capitalize
        ${risqueBadge[patient.niveau_risque] ?? 'bg-gray-100 text-gray-600'}`}>
        {risqueIcon[patient.niveau_risque] ?? '⚪'}{' '}
        {patient.niveau_risque?.replace('_', ' ') ?? '—'}
      </span>
    </td>

    {/* Dernière tension */}
    <td className="px-4 py-3">
      {patient.derniere_systolique ? (
        <div>
          <p className="text-sm font-bold text-gray-800">
            {patient.derniere_systolique}/{patient.derniere_diastolique}
            <span className="text-xs text-gray-400 font-normal ml-1">mmHg</span>
          </p>
          {patient.dernier_statut && (
            <StatutBadge
              statut={patient.dernier_statut as StatutTension}
              size="sm"
            />
          )}
        </div>
      ) : (
        <span className="text-gray-400 text-xs">Aucune mesure</span>
      )}
    </td>

    {/* Alertes */}
    <td className="px-4 py-3">
      {patient.alertes_actives > 0 ? (
        <span className="inline-flex items-center gap-1 bg-red-100 text-red-700
                         text-xs font-bold px-2.5 py-1 rounded-full">
          {patient.alertes_actives} 🚨
        </span>
      ) : (
        <span className="text-green-600 text-xs font-semibold">✓ OK</span>
      )}
    </td>

    {/* Action */}
    <td className="px-4 py-3">
      {onDetail && (
        <button
          onClick={() => onDetail(patient.id)}
          className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100
                     font-semibold px-3 py-1.5 rounded-lg transition-colors"
        >
          Voir →
        </button>
      )}
    </td>
  </tr>
);

export default PatientRow;
