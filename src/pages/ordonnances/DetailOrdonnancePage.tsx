import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ordonnanceApi } from '../../api/ordonnance.api';
import { useAuthStore } from '../../store/auth.store';
import TrashIcon         from '../../components/ui/TrashIcon';
import type { Ordonnance } from '../../types/medicament.types';
import { format }        from 'date-fns';
import { fr }            from 'date-fns/locale';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';

const statutStyles: Record<string, string> = {
  active:  'bg-green-100 text-green-800',
  expiree: 'bg-gray-100 text-gray-600',
  annulee: 'bg-red-100 text-red-700',
};

const DetailOrdonnancePage: React.FC = () => {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isPatient = user?.role === 'patient';
  const isCardiologue = user?.role === 'cardiologue';
  const [ordonnance, setOrdonnance] = useState<Ordonnance | null>(null);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    ordonnanceApi.detail(Number(id))
      .then(res => setOrdonnance(res.data.data))
      .catch(() => navigate('/ordonnances'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className={`animate-spin w-8 h-8 border-4 border-t-transparent rounded-full ${
        isCardiologue ? 'border-teal-600' : 'border-blue-600'
      }`}/>
    </div>
  );
  if (!ordonnance) return null;

  const pal = isCardiologue
    ? {
        header: 'bg-gradient-to-r from-teal-700 to-emerald-900',
        sub:    'text-teal-100',
        meta:   'text-teal-200',
      }
    : {
        header: 'bg-gradient-to-r from-blue-600 to-blue-700',
        sub:    'text-blue-100',
        meta:   'text-blue-200',
      };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      {isCardiologue && <CardiologueSectionHero variant="ordonnances" compact className="mb-2" />}

      <div className="flex items-center gap-3 flex-wrap justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Détail ordonnance</h1>
        {isPatient && (
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm('Retirer cette ordonnance de votre espace ?')) return;
              try {
                await ordonnanceApi.supprimer(Number(id));
                navigate('/ordonnances');
              } catch { /* ignore */ }
            }}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-red-400 bg-red-100
                       px-4 py-2.5 text-sm font-bold text-red-900 shadow-md hover:bg-red-200
                       hover:border-red-500 transition-colors"
          >
            <TrashIcon className="w-5 h-5 shrink-0" />
            Supprimer de mon espace
          </button>
        )}
      </div>

      {/* En-tête */}
      <div className={`${pal.header} rounded-2xl p-6 text-white shadow-sm`}>
        <div className="flex justify-between items-start gap-4">
          <div>
            <p className={`${pal.sub} text-sm`}>HyperTrack — Ordonnance médicale</p>
            <p className="text-xl font-bold mt-1">
              Dr. {ordonnance.medecin_prenom} {ordonnance.medecin_nom}
            </p>
            <p className={`${pal.sub} text-sm mt-1`}>
              Patient : {ordonnance.patient_prenom} {ordonnance.patient_nom}
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0
            ${statutStyles[ordonnance.statut]}`}>
            {ordonnance.statut}
          </span>
        </div>
        <div className="mt-4">
          <p className={`${pal.meta} text-xs`}>Date d&apos;émission</p>
          <p className="font-medium">
            {format(new Date(ordonnance.date_emission), 'dd MMM yyyy', { locale: fr })}
          </p>
        </div>
      </div>

      {/* Médicaments */}
      <div className={`bg-white rounded-2xl border shadow-sm p-6 ${
        isCardiologue ? 'border-teal-100' : 'border-gray-100'
      }`}>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          💊 Médicaments prescrits ({ordonnance.lignes?.length ?? 0})
        </h2>
        <div className="space-y-3">
          {ordonnance.lignes?.map((l, i) => (
            <div
              key={i}
              className={`border rounded-xl p-4 ${
                isCardiologue ? 'border-teal-100 bg-teal-50/30' : 'border-gray-100'
              }`}
            >
              <p className="font-semibold text-gray-900">{l.medicament_nom}</p>
              {l.dci && <p className="text-xs text-gray-400">{l.dci}</p>}
              <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
                {l.dose      && <div><p className="text-xs text-gray-400">Dose</p><p className="font-medium">{l.dose}</p></div>}
                {l.frequence && <div><p className="text-xs text-gray-400">Fréquence</p><p className="font-medium">{l.frequence}</p></div>}
                {l.duree     && <div><p className="text-xs text-gray-400">Durée</p><p className="font-medium">{l.duree}</p></div>}
              </div>
              {l.instructions && (
                <p className="mt-2 text-sm text-gray-500 italic">{l.instructions}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {ordonnance.instructions && (
        <div className={`rounded-xl p-4 border ${
          isCardiologue
            ? 'bg-amber-50 border-amber-200'
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <p className={`text-sm font-semibold mb-1 ${
            isCardiologue ? 'text-amber-900' : 'text-yellow-800'
          }`}>
            📌 Instructions générales
          </p>
          <p className={`text-sm ${isCardiologue ? 'text-amber-900' : 'text-yellow-700'}`}>
            {ordonnance.instructions}
          </p>
        </div>
      )}
    </div>
  );
};

export default DetailOrdonnancePage;
