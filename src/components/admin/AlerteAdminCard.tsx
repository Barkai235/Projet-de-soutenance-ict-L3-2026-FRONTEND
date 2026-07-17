import React from 'react';
import type { AlerteAdmin } from '../../types/admin.types';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

interface Props { alerte: AlerteAdmin; }

const niveauConfig: Record<string, { bg: string; border: string; icon: string }> = {
  critique: { bg: 'bg-purple-50', border: 'border-purple-300', icon: '🚨' },
  danger:   { bg: 'bg-red-50',    border: 'border-red-300',    icon: '⚠️' },
  warning:  { bg: 'bg-orange-50', border: 'border-orange-200', icon: '⚡' },
};

const AlerteAdminCard: React.FC<Props> = ({ alerte }) => {
  const config = niveauConfig[alerte.niveau] ?? niveauConfig.danger;
  const date   = format(new Date(alerte.created_at), 'dd MMM yyyy à HH:mm', { locale: fr });

  return (
    <div className={`rounded-xl border-2 p-4 ${config.bg} ${config.border}
      ${alerte.resolu ? 'opacity-50' : ''}`}>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{config.icon}</span>
          <div>
            <p className="font-bold text-sm text-gray-900">
              {alerte.type_alerte === 'crise_hypertensive'
                ? 'Crise hypertensive'
                : 'Hypertension stade 2'}
            </p>
            <p className="text-xl font-bold text-gray-800 mt-1">
              {alerte.systolique}/{alerte.diastolique} mmHg
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Patient : <span className="font-semibold">
                {alerte.patient_prenom} {alerte.patient_nom}
              </span>
            </p>
            <p className="text-xs text-gray-400 mt-1">{date}</p>
          </div>
        </div>

        <span className={`text-xs px-2 py-1 rounded-full font-semibold self-start
          ${alerte.resolu ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {alerte.resolu ? '✓ Résolue' : '● Active'}
        </span>
      </div>
    </div>
  );
};

export default AlerteAdminCard;
