import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ordonnanceApi }  from '../../api/ordonnance.api';
import { useAuthStore }   from '../../store/auth.store';
import type { Ordonnance } from '../../types/medicament.types';
import { format } from 'date-fns';
import { fr }    from 'date-fns/locale';
import TrashIcon from '../../components/ui/TrashIcon';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';

type Filtre = 'toutes' | 'annulee';

const statutCfg: Record<string, { label: string; bg: string; dot: string }> = {
  active:  { label: 'Active',  bg: 'bg-green-50  text-green-700  border border-green-200',  dot: 'bg-green-500'  },
  expiree: { label: 'Expirée', bg: 'bg-gray-50   text-gray-500   border border-gray-200',   dot: 'bg-gray-400'   },
  annulee: { label: 'Annulée', bg: 'bg-red-50    text-red-600    border border-red-200',     dot: 'bg-red-500'    },
};

const OrdonnancesPage: React.FC = () => {
  const navigate      = useNavigate();
  const { pathname }  = useLocation();
  const { user }      = useAuthStore();
  const isCardiologue = user?.role === 'cardiologue';
  const isPatient     = user?.role === 'patient';

  const [ordonnances, setOrdonnances] = useState<Ordonnance[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [filtre,      setFiltre]      = useState<Filtre>('toutes');
  const [search,      setSearch]      = useState('');
  const charger = useCallback(() => {
    setLoading(true);
    const fetch = isCardiologue
      ? ordonnanceApi.ordonnancesCardiologue()
      : ordonnanceApi.mesOrdonnances();
    fetch
      .then(res => setOrdonnances(res.data.data))
      .catch(() => setError('Erreur lors du chargement'))
      .finally(() => setLoading(false));
  }, [isCardiologue]);

  useEffect(() => { charger(); }, [charger, pathname]);

  const filtres: { key: Filtre; label: string }[] = [
    { key: 'toutes',  label: 'Toutes'   },
    { key: 'annulee', label: 'Annulées' },
  ];

  const liste = ordonnances
    .filter(o => filtre === 'toutes' || o.statut === filtre)
    .filter(o => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        o.patient_nom?.toLowerCase().includes(q) ||
        o.patient_prenom?.toLowerCase().includes(q) ||
        o.medecin_nom?.toLowerCase().includes(q) ||
        format(new Date(o.date_emission), 'dd MMM yyyy', { locale: fr }).toLowerCase().includes(q)
      );
    });

  const handleSupprimer = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!window.confirm('Retirer cette ordonnance de votre espace ?')) return;
    try {
      await ordonnanceApi.supprimer(id);
      charger();
    } catch {
      setError('Impossible de supprimer cette ordonnance');
    }
  };

  const handleSupprimerToutes = async () => {
    if (ordonnances.length === 0) return;
    if (!window.confirm(
      `Supprimer les ${ordonnances.length} ordonnances de votre historique ? Cette action est irréversible.`
    )) return;
    try {
      await ordonnanceApi.supprimerToutes();
      charger();
    } catch {
      setError('Erreur lors de la suppression groupée');
    }
  };

  return (
    <div className="space-y-5">
      {isCardiologue ? (
        <CardiologueSectionHero variant="ordonnances" />
      ) : (
        <div className="rounded-2xl p-4 text-white shadow-sm bg-gradient-to-r from-emerald-600 to-teal-800">
          <p className="text-xs uppercase tracking-widest font-semibold text-white/80">Vos ordonnances</p>
          <p className="text-sm mt-1 text-white/90">Consultez les prescriptions émises par votre cardiologue assigné.</p>
        </div>
      )}

      {isCardiologue ? (
        <SuiviWorkflowBanner variant="cardio-ordonnances" />
      ) : (
        <SuiviWorkflowBanner variant="patient-ordonnances" />
      )}

      {/* En-tête */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isCardiologue ? '📋 Synthèse des ordonnances' : '📋 Ordonnances'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {ordonnances.length === 0
              ? 'Aucune ordonnance pour le moment'
              : `${ordonnances.length} ordonnance${ordonnances.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isPatient && ordonnances.length >= LISTE_BULK_SUPPRESSION_MIN && (
            <button
              type="button"
              onClick={handleSupprimerToutes}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-red-400
                         bg-red-100 px-4 py-2.5 text-sm font-bold text-red-800 shadow-sm
                         hover:bg-red-200 hover:border-red-500 transition-colors"
            >
              <TrashIcon className="w-5 h-5 shrink-0" />
              Tout supprimer
            </button>
          )}
          {isCardiologue && (ordonnances.length > 0 || search.trim() !== '') && (
            <button
              onClick={() => navigate('/ordonnances/nouvelle')}
              className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white
                         font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
            >
              <span className="text-lg leading-none">+</span>
              Nouvelle ordonnance
            </button>
          )}
        </div>
      </div>

      {/* Filtres + Recherche */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
          {filtres.map(f => (
            <button
              key={f.key}
              onClick={() => setFiltre(f.key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all
                ${filtre === f.key
                  ? isCardiologue ? 'bg-white text-teal-800 shadow-sm' : 'bg-white text-emerald-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'}`}
            >
              {f.label}
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold
                ${filtre === f.key
                  ? (isCardiologue ? 'bg-teal-100 text-teal-800' : 'bg-emerald-100 text-emerald-800')
                  : 'bg-gray-200 text-gray-400'}`}>
                {f.key === 'toutes'
                  ? ordonnances.length
                  : ordonnances.filter(o => o.statut === f.key).length}
              </span>
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Rechercher…"
          className={`rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                     focus:outline-none focus:ring-2 ${isCardiologue ? 'focus:ring-teal-400' : 'focus:ring-emerald-400'}
                     bg-gray-50 placeholder-gray-400 w-52 ml-auto`}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : liste.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-14 text-center">
          <p className="text-5xl mb-3">📋</p>
          <p className="text-gray-500 font-semibold">
            {search ? 'Aucun résultat' : 'Aucune ordonnance'}
          </p>
          {isCardiologue && !search && (
            <button
              onClick={() => navigate('/ordonnances/nouvelle')}
              className="mt-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold
                         px-5 py-2.5 rounded-xl transition-colors text-sm"
            >
              Créer la première ordonnance
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {liste.map(o => {
            const cfg       = statutCfg[o.statut] ?? statutCfg.expiree;
            const dateEmis  = format(new Date(o.date_emission), 'dd MMM yyyy', { locale: fr });
            const nbMeds    = o.lignes?.length ?? 0;
            const personne  = isCardiologue
              ? (o.patient_prenom && o.patient_nom
                  ? `${o.patient_prenom} ${o.patient_nom}`
                  : `Patient #${o.patient_id}`)
              : (o.medecin_prenom && o.medecin_nom
                  ? `Dr. ${o.medecin_prenom} ${o.medecin_nom}`
                  : null);

            return (
              <div
                key={o.id}
                onClick={() => navigate(`/ordonnances/${o.id}`)}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm p-5
                           cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all
                           flex items-start gap-4"
              >
                {/* Icône */}
                <div className={`w-11 h-11 rounded-xl flex items-center
                                justify-center text-xl flex-shrink-0 transition-colors
                                ${isCardiologue ? 'bg-teal-50 group-hover:bg-teal-100' : 'bg-emerald-50 group-hover:bg-emerald-100'}`}>
                  📋
                </div>

                {/* Contenu */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-semibold text-gray-900">
                        Ordonnance du {dateEmis}
                      </p>
                      {personne && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          {isCardiologue ? '👤 ' : '👨‍⚕️ '}{personne}
                        </p>
                      )}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                                      flex items-center gap-1.5 flex-shrink-0 ${cfg.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}/>
                      {cfg.label}
                    </span>
                  </div>

                  {/* Médicaments */}
                  {o.lignes && o.lignes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {o.lignes.slice(0, 3).map((l, i) => (
                        <span key={i}
                              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5
                                         rounded-lg font-medium">
                          💊 {l.medicament_nom ?? `Méd. #${l.medicament_id}`}
                          {l.dose ? ` ${l.dose}` : ''}
                        </span>
                      ))}
                      {nbMeds > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5
                                         rounded-lg font-medium">
                          +{nbMeds - 3} autre(s)
                        </span>
                      )}
                    </div>
                  )}

                  {/* Pied */}
                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    {nbMeds > 0 && (
                      <span className="text-xs text-gray-400">
                        {nbMeds} médicament(s)
                      </span>
                    )}
                    {isPatient && (
                      <button
                        type="button"
                        onClick={e => handleSupprimer(e, o.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border-2 border-red-400 bg-red-50
                                   px-3 py-1.5 text-xs font-bold text-red-800 shadow-sm
                                   hover:bg-red-100"
                      >
                        <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                        Supprimer
                      </button>
                    )}
                    <span className={`ml-auto text-xs ${isCardiologue ? 'text-teal-600' : 'text-emerald-600'} font-semibold`}>
                      Voir le détail →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdonnancesPage;
