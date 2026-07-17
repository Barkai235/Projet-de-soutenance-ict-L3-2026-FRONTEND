import React from 'react';
import type { AlerteActive, PatientEnAlerte } from '../../types/dashboard.types';

interface PropsPatient  { alerte: AlerteActive;      type: 'patient'; }
interface PropsMedecin  { alerte: PatientEnAlerte;   type: 'medecin'; }
type Props = PropsPatient | PropsMedecin;

const niveauConfig = {
  critique: { bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-800', icon: '🚨' },
  danger:   { bg: 'bg-red-50',    border: 'border-red-300',    text: 'text-red-800',    icon: '⚠️' },
  warning:  { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', icon: '⚡' },
};

const AlerteCard: React.FC<Props> = ({ alerte, type }) => {
  const niveau  = (alerte as AlerteActive).niveau ?? 'danger';
  const config  = niveauConfig[niveau as keyof typeof niveauConfig] ?? niveauConfig.danger;
  const date    = new Date(
    type === 'patient'
      ? (alerte as AlerteActive).created_at
      : (alerte as PatientEnAlerte).alerte_date
  ).toLocaleString('fr-FR');

  return (
    <div className={`rounded-xl border-2 p-4 ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{config.icon}</span>
        <div className="flex-1">
          <p className={`font-bold text-sm ${config.text}`}>
            {alerte.type_alerte === 'crise_hypertensive'
              ? 'Crise hypertensive'
              : 'Hypertension stade 2'}
          </p>
          <p className="text-lg font-bold text-gray-800 mt-1">
            {alerte.systolique}/{alerte.diastolique} mmHg
          </p>
          {type === 'medecin' && (
            <p className="text-sm text-gray-600 font-medium mt-1">
              Patient : {(alerte as PatientEnAlerte).prenom}{' '}
              {(alerte as PatientEnAlerte).nom}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">{date}</p>
        </div>
      </div>
    </div>
  );
};

export default AlerteCard;