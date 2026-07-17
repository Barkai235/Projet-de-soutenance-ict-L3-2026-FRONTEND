import React from 'react';
import { rapportApi } from '../../api/rapport.api';

const RapportsPatientPage: React.FC = () => {
  return (
    <div className="w-full space-y-6 pb-4">
      <header className="workspace-header border-l-4 border-l-emerald-500 rounded-2xl p-5 bg-white border border-slate-100 shadow-sm">
        <h1 className="workspace-title text-slate-900">Export de suivi</h1>
        <p className="workspace-subtitle text-slate-600 mt-1 text-sm">
          Prévisualisez ou téléchargez votre rapport personnel (mesures, alertes, rappels, ordonnances selon le serveur).
        </p>
      </header>

      <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => rapportApi.previsualiser()}
            className="rounded-xl border border-emerald-300 text-emerald-800 font-semibold px-4 py-2.5 text-sm hover:bg-emerald-50 transition-colors"
          >
            Ouvrir l’aperçu
          </button>
          <button
            type="button"
            onClick={() => rapportApi.exporterRapport()}
            className="rounded-xl bg-emerald-600 text-white font-semibold px-4 py-2.5 text-sm hover:bg-emerald-700 transition-colors"
          >
            Télécharger
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Utilise votre session en cours. Une nouvelle fenêtre peut s’ouvrir.
        </p>
      </div>
    </div>
  );
};

export default RapportsPatientPage;
