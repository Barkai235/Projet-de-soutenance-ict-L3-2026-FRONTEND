import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mesureApi } from '../../api/mesure.api';
import type { Mesure } from '../../types/mesure.types';
import StatutBadge   from '../../components/mesures/StatutBadge';
import TrashIcon     from '../../components/ui/TrashIcon';
import { useAuthStore } from '../../store/auth.store';
import { format }    from 'date-fns';
import { fr }        from 'date-fns/locale';

// Helper local (même logique que backend)
const classifierTensionFront = (sys: number, dia: number) => {
  if (sys >= 180 || dia >= 120) return { label: 'Crise hypertensive',   description: 'Tension dangereusement élevée.', urgence: true };
  if (sys >= 160 || dia >= 100) return { label: 'Hypertension stade 2', description: 'Tension très élevée.',            urgence: true };
  if (sys >= 140 || dia >= 90)  return { label: 'Hypertension stade 1', description: 'Tension élevée.',                  urgence: false };
  if (sys >= 120 || dia >= 80)  return { label: 'Pré-hypertension',     description: 'Légèrement élevée.',               urgence: false };
  return                               { label: 'Normal',               description: 'Valeurs normales.',                urgence: false };
};

const DetailMesurePage: React.FC = () => {
  const { id }    = useParams<{ id: string }>();
  const navigate  = useNavigate();
  const role = useAuthStore((s) => s.user?.role);
  const [mesure,  setMesure]  = useState<Mesure | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mesureApi.detail(Number(id))
      .then(res => setMesure(res.data.data))
      .catch(() => navigate('/mesures'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className={`animate-spin w-8 h-8 border-4 border-t-transparent rounded-full ${
        role === 'cardiologue' ? 'border-teal-600' :
        role === 'patient' ? 'border-emerald-600' : 'border-blue-600'
      }`}/>
    </div>
  );

  if (!mesure) return null;

  const classif = classifierTensionFront(mesure.systolique, mesure.diastolique);
  const isCardiologue = role === 'cardiologue';
  const isPatient     = role === 'patient';
  const accentRing = isCardiologue ? 'border-teal-100' : isPatient ? 'border-emerald-100' : 'border-sky-100';

  const handleSupprimer = async () => {
    if (!mesure || !isPatient) return;
    if (!confirm('Supprimer cette mesure de l\'historique ?')) return;
    try {
      await mesureApi.supprimer(mesure.id);
      navigate('/mesures');
    } catch {
      navigate('/mesures');
    }
  };

  return (
    <div className={isPatient ? 'w-full' : 'max-w-2xl mx-auto p-6'}>
      <div className={`rounded-2xl p-4 text-white shadow-sm mb-5 ${isCardiologue
        ? 'bg-gradient-to-r from-teal-700 to-emerald-900'
        : isPatient
          ? 'bg-gradient-to-r from-emerald-600 to-teal-800'
          : 'bg-gradient-to-r from-sky-600 to-indigo-700'}`}>
        <p className="text-xs uppercase tracking-widest font-semibold text-white/80">Détail clinique</p>
        <p className="text-sm mt-1">Analyse de la mesure tensionnelle et conditions de mesure.</p>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Détail de la mesure</h1>
      </div>

      {/* Valeurs */}
      <div className={`rounded-2xl p-8 text-center mb-6 border-2
        ${classif.urgence ? 'bg-red-50 border-red-200' : isCardiologue ? 'bg-teal-50 border-teal-100' : isPatient ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
        <div className="flex items-baseline justify-center gap-2">
          <span className={`text-7xl font-bold ${isCardiologue ? 'text-teal-800' : isPatient ? 'text-emerald-800' : 'text-blue-700'}`}>{mesure.systolique}</span>
          <span className="text-4xl text-gray-400 font-light">/</span>
          <span className="text-5xl font-semibold text-gray-600">{mesure.diastolique}</span>
          <span className="text-lg text-gray-400">mmHg</span>
        </div>
        {mesure.pouls && (
          <p className="text-gray-500 mt-2">❤️ {mesure.pouls} bpm</p>
        )}
        <div className="mt-4">
          <StatutBadge statut={mesure.statut} />
        </div>
        <p className="text-sm text-gray-600 mt-3">{classif.description}</p>
        {classif.urgence && (
          <p className="text-red-700 font-bold text-sm mt-2">
            🚨 Consultez immédiatement votre cardiologue !
          </p>
        )}
      </div>

      {/* Détails */}
      <div className={`bg-white rounded-2xl border ${accentRing} shadow-sm p-6 space-y-4`}>
        <h2 className="text-lg font-semibold text-gray-800">Informations</h2>
        {[
          { label: 'Date & heure', value: format(new Date(mesure.date_mesure), 'dd MMMM yyyy à HH:mm', { locale: fr }) },
          { label: 'Bras utilisé', value: mesure.bras === 'gauche' ? '💪 Bras gauche' : '💪 Bras droit' },
          { label: 'Position',     value: mesure.position },
          { label: 'Contexte',     value: mesure.contexte },
          { label: 'Source',       value: mesure.source },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-sm text-gray-500">{label}</span>
            <span className="text-sm font-medium text-gray-800 capitalize">{value}</span>
          </div>
        ))}

        {mesure.note && (
          <div className="pt-2">
            <p className="text-sm text-gray-500 mb-1">Note</p>
            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 italic">
              "{mesure.note}"
            </p>
          </div>
        )}

        {isPatient && (
          <div className="pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleSupprimer}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border-2 border-red-400
                         bg-red-50 px-4 py-2.5 text-sm font-bold text-red-900 shadow-sm
                         hover:bg-red-100 hover:border-red-500 transition-colors"
            >
              <TrashIcon className="w-5 h-5 shrink-0" />
              Supprimer cette mesure
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailMesurePage;