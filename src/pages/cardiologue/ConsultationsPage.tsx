import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { rendezVousApi } from '../../api/rendezVous.api';
import TrashIcon         from '../../components/ui/TrashIcon';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';

interface RDV {
  id:             number;
  patient_nom:    string;
  patient_prenom: string;
  date_rdv:       string;
  statut:         'en_attente' | 'confirme' | 'annule' | 'termine';
  type:           'video' | 'telephonique' | 'cabinet';
  motif:          string;
  compte_rendu:   string | null;
}

type Filtre = 'tous' | 'en_attente' | 'confirme' | 'termine';

const LISTE_LONGUE_SEUIL = 5;

/** Cardiologue : retirer de l’historique seulement annulés / terminés */
const peutSupprimerHistoriqueCardio = (s: string) =>
  ['annule', 'termine'].includes(s);

const statutBadge: Record<string, string> = {
  en_attente: 'bg-yellow-100 text-yellow-700',
  confirme:   'bg-green-100  text-green-700',
  annule:     'bg-red-100    text-red-700',
  termine:    'bg-gray-100   text-gray-500',
};

const typeIcon: Record<string, string> = {
  video:        '🎥',
  telephonique: '📞',
  cabinet:      '🏥',
};

const ConsultationsPage: React.FC = () => {
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const [rdvList,    setRdvList]    = useState<RDV[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [filtre,     setFiltre]     = useState<Filtre>('tous');
  const [compteRenduId,  setCompteRenduId]  = useState<number | null>(null);
  const [compteRenduTxt, setCompteRenduTxt] = useState('');
  const [error,  setError]  = useState<string | null>(null);

  const charger = useCallback(() => {
    setLoading(true);
    rendezVousApi.listerCardiologue()
      .then(r => setRdvList(r.data.data ?? []))
      .catch(() => setRdvList([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { charger(); }, [charger, pathname]);

  const handleAction = async (id: number, action: 'confirmer' | 'refuser' | 'annuler') => {
    try {
      if (action === 'confirmer') await rendezVousApi.confirmer(id);
      else if (action === 'refuser')  await rendezVousApi.refuser(id);
      else if (action === 'annuler')  await rendezVousApi.annuler(id);
      charger();
    } catch { setError('Action impossible'); }
  };

  const handleTerminer = async () => {
    if (!compteRenduId) return;
    try {
      await rendezVousApi.terminer(compteRenduId, compteRenduTxt);
      setCompteRenduId(null);
      setCompteRenduTxt('');
      charger();
    } catch { setError('Impossible de terminer la consultation'); }
  };

  const handleRejoindre = async (id: number) => {
    try {
      const res = await rendezVousApi.rejoindre(id);
      navigate(`/rendez-vous/${id}/appel`, { state: res.data.data });
    } catch {
      setError('Impossible de rejoindre la consultation.');
    }
  };

  const handleSupprimerHistorique = async (id: number) => {
    try {
      await rendezVousApi.supprimer(id);
      charger();
    } catch {
      setError('Impossible de retirer ce rendez-vous de l’historique.');
    }
  };

  const handleSupprimerTousHistorique = async () => {
    if (rdvList.length === 0) return;
    if (!window.confirm(
      `Retirer les rendez-vous annulés ou terminés de votre historique (jusqu’à ${rdvList.length} entrées traitées) ?`
    )) return;
    try {
      await rendezVousApi.supprimerTous();
      charger();
    } catch {
      setError('Erreur lors de la suppression groupée.');
    }
  };

  const filtres: { key: Filtre; label: string }[] = [
    { key: 'tous',       label: 'Tous' },
    { key: 'en_attente', label: 'En attente' },
    { key: 'confirme',   label: 'Confirmés' },
    { key: 'termine',    label: 'Terminés' },
  ];

  const affichés = filtre === 'tous'
    ? rdvList
    : rdvList.filter(r => r.statut === filtre);

  return (
    <div className="space-y-5">
      <CardiologueSectionHero variant="consultations" />

      <SuiviWorkflowBanner variant="cardio-rdv" />

      <div className="workspace-header border-slate-200/80 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <h1 className="workspace-title">Vos rendez-vous</h1>
          {rdvList.length >= LISTE_LONGUE_SEUIL && (
            <button
              type="button"
              onClick={handleSupprimerTousHistorique}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-red-400 bg-red-100
                         px-4 py-2 text-sm font-bold text-red-900 shadow-sm hover:bg-red-200
                         hover:border-red-500 transition-colors"
            >
              <TrashIcon className="w-5 h-5 shrink-0" />
              Tout supprimer (historique)
            </button>
          )}
        </div>
        <div
          className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2"
          role="tablist"
          aria-label="Filtrer les rendez-vous"
        >
          {filtres.map(f => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filtre === f.key}
              onClick={() => setFiltre(f.key)}
              className={`flex min-h-[2.75rem] w-full items-center justify-center gap-1 rounded-xl px-2 py-2
                text-center text-sm font-semibold leading-tight transition-colors
                ${filtre === f.key
                  ? 'bg-teal-700 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-300'}`}
            >
              <span className="inline-flex flex-wrap items-center justify-center gap-x-1">
                <span>{f.label}</span>
                {f.key !== 'tous' && (
                  <span className="text-xs font-medium opacity-80 tabular-nums">
                    ({rdvList.filter(r => r.statut === f.key).length})
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Modal compte rendu */}
      {compteRenduId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Terminer la consultation
            </h3>
            <textarea
              value={compteRenduTxt}
              onChange={e => setCompteRenduTxt(e.target.value)}
              rows={5}
              placeholder="Compte rendu de la consultation (facultatif)…"
              className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleTerminer}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white
                           font-semibold py-2.5 rounded-xl transition-colors"
              >
                Terminer
              </button>
              <button
                onClick={() => { setCompteRenduId(null); setCompteRenduTxt(''); }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700
                           font-semibold py-2.5 rounded-xl transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : affichés.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
          <p className="text-4xl mb-3">📅</p>
          <p className="text-gray-500 font-medium">Aucune consultation</p>
        </div>
      ) : (
        <div className="space-y-3">
          {affichés.map(rdv => (
            <div key={rdv.id}
                 className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                      ${statutBadge[rdv.statut] ?? 'bg-gray-100 text-gray-500'}`}>
                      {rdv.statut.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-400">
                      {typeIcon[rdv.type]} {rdv.type}
                    </span>
                  </div>

                  <p className="font-semibold text-gray-900">
                    {rdv.patient_prenom} {rdv.patient_nom}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {new Date(rdv.date_rdv).toLocaleString('fr-FR', {
                      weekday: 'long', day: 'numeric', month: 'long',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                  {rdv.motif && (
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{rdv.motif}</p>
                  )}
                  {rdv.compte_rendu && (
                    <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                      <p className="text-xs font-semibold text-gray-600">Compte rendu :</p>
                      <p className="text-xs text-gray-500">{rdv.compte_rendu}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {rdv.statut === 'confirme' && rdv.type === 'video' && (
                    <button
                      onClick={() => handleRejoindre(rdv.id)}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white
                                 text-xs font-semibold rounded-xl transition-colors"
                    >
                      🎥 Rejoindre la visio
                    </button>
                  )}
                  {rdv.statut === 'en_attente' && (
                    <>
                      <button
                        onClick={() => handleAction(rdv.id, 'confirmer')}
                        className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700
                                   text-xs font-semibold rounded-xl transition-colors"
                      >
                        ✓ Confirmer
                      </button>
                      <button
                        onClick={() => handleAction(rdv.id, 'refuser')}
                        className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600
                                   text-xs font-semibold rounded-xl transition-colors"
                      >
                        ✗ Refuser
                      </button>
                    </>
                  )}

                  {rdv.statut === 'confirme' && (
                    <button
                      onClick={() => setCompteRenduId(rdv.id)}
                      className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800
                                 text-xs font-semibold rounded-xl transition-colors"
                    >
                      ✓ Terminer
                    </button>
                  )}

                  {(rdv.statut === 'en_attente' || rdv.statut === 'confirme') && (
                    <button
                      onClick={() => {
                        if (window.confirm('Annuler cette consultation ?'))
                          handleAction(rdv.id, 'annuler');
                      }}
                      className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600
                                 text-xs font-semibold rounded-xl transition-colors"
                    >
                      Annuler
                    </button>
                  )}

                  {peutSupprimerHistoriqueCardio(rdv.statut) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Retirer cette consultation de votre historique ?'))
                          handleSupprimerHistorique(rdv.id);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2
                                 border-red-400 bg-red-50 text-xs font-bold text-red-900 shadow-sm
                                 hover:bg-red-100 min-w-[11rem]"
                    >
                      <TrashIcon className="w-4 h-4 shrink-0" />
                      Retirer de l’historique
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConsultationsPage;
