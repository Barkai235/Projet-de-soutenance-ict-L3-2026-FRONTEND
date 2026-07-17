import React, { useState, useCallback } from 'react';
import { useNavigate }     from 'react-router-dom';
import PatientPageHeader   from '../../components/patient/PatientPageHeader';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';
import { assignationApi } from '../../api/assignation.api';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { format }         from 'date-fns';
import { fr }             from 'date-fns/locale';
import TrashIcon          from '../../components/ui/TrashIcon';
import { parseMesDemandesPayload } from '../../utils/assignationMesDemandes.utils';

interface Demande {
  id:              number;
  medecin_id:      number;
  motif:           string;
  urgence:         'routine' | 'moderee' | 'urgente';
  antecedents:     string | null;
  statut:          'en_attente' | 'acceptee' | 'refusee' | 'annulee';
  motif_refus:     string | null;
  message_refus:   string | null;
  created_at:      string;
  medecin_nom:     string;
  medecin_prenom:  string;
  specialite:      string;
  hopital:         string;
}

const statutCfg = {
  en_attente: { label: 'En attente',  bg: 'bg-amber-50  text-amber-700  border-amber-200',  icon: '⏳' },
  acceptee:   { label: 'Acceptée',    bg: 'bg-green-50  text-green-700  border-green-200',  icon: '✅' },
  refusee:    { label: 'Refusée',     bg: 'bg-red-50    text-red-700    border-red-200',     icon: '❌' },
  annulee:    { label: 'Annulée',     bg: 'bg-gray-100  text-gray-500   border-gray-200',    icon: '○'  },
};

const urgenceCfg = {
  routine:  { label: 'Routine',  dot: 'bg-green-500',  text: 'text-green-700'  },
  moderee:  { label: 'Modérée',  dot: 'bg-orange-500', text: 'text-orange-700' },
  urgente:  { label: 'Urgente',  dot: 'bg-red-500',    text: 'text-red-700'    },
};

/** Libellé / style : fin de suivi (pas une « annulation » négative). */
const statutDemandeAffiche = (d: Demande) => {
  if (d.statut === 'annulee' && d.motif_refus === 'fin_suivi') {
    return {
      label: 'Suivi terminé',
      bg:    'bg-slate-100 text-slate-700 border border-slate-200',
      icon:  '✓',
    } as const;
  }
  return statutCfg[d.statut] ?? statutCfg.annulee;
};

const MesDemandesPage: React.FC = () => {
  const navigate = useNavigate();
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [monCardiologue, setMonCardiologue] = useState<{ id: number; nom: string; prenom: string } | null>(null);
  const [finLoading, setFinLoading] = useState(false);
  const [historiqueOuvert, setHistoriqueOuvert] = useState(false);

  const charger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await assignationApi.mesDemandes();
      const { demandes: list, cardiologueAssigne } = parseMesDemandesPayload<Demande>(res.data.data);
      setDemandes(list);
      setMonCardiologue(cardiologueAssigne);
    } catch {
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  const terminerMonSuivi = async () => {
    if (!window.confirm('Voulez-vous vraiment mettre fin à votre suivi actuel ?')) return;
    setFinLoading(true);
    try {
      await assignationApi.finMonSuivi();
      await charger();
    } catch {
      setError('Impossible de mettre fin au suivi pour le moment');
    } finally {
      setFinLoading(false);
    }
  };

  useAutoRefresh(charger);

  const enAttente = demandes.filter(d => d.statut === 'en_attente');
  const autres    = demandes.filter(d => d.statut !== 'en_attente');
  /** Tant qu’un suivi est actif, on n’affiche pas l’historique des demandes (acceptée / refusée / annulée). */
  const afficherHistorique = !monCardiologue && autres.length > 0;

  return (
    <div className="w-full space-y-5">

      <PatientPageHeader
        icon="📥"
        eyebrow="Assignation"
        title="Mon suivi cardiologue"
        subtitle="Suivi actif ou historique des demandes passées"
        right={
          <div className="flex flex-wrap gap-2 justify-end">
            {monCardiologue && (
              <button
                type="button"
                onClick={terminerMonSuivi}
                disabled={finLoading}
                className="bg-red-50 hover:bg-red-100 text-red-700 font-semibold
                           text-sm px-4 py-2 rounded-xl transition-colors border border-red-200"
              >
                {finLoading ? '...' : 'Fin de suivi'}
              </button>
            )}
            {!monCardiologue && (loading || demandes.length > 0) && (
              <button
                type="button"
                onClick={() => navigate('/trouver-cardiologue')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold
                           text-sm px-4 py-2 rounded-xl transition-colors shadow-sm"
              >
                + Nouvelle demande
              </button>
            )}
          </div>
        }
      />

      <SuiviWorkflowBanner variant="patient-suivi" />

      {monCardiologue && (
        <div
          className="-mt-1 mb-1 rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50
                     px-4 py-3 shadow-sm flex items-start gap-3"
          role="status"
          aria-live="polite"
        >
          <span className="relative flex h-3 w-3 shrink-0 mt-1.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-white" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Suivi actif</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              Dr {monCardiologue.prenom} {monCardiologue.nom}
            </p>
            <p className="text-xs text-slate-600 mt-1 leading-snug">
              L’historique des demandes n’est pas affiché pendant le suivi. Après <strong>Fin de suivi</strong>, vos
              demandes passées réapparaîtront ci-dessous.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent
                           rounded-full animate-spin"/>
        </div>
      ) : demandes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200
                         p-14 text-center">
          <p className="text-5xl mb-3">📭</p>
          <p className="text-gray-500 font-semibold">Aucune demande envoyée</p>
          {monCardiologue ? (
            <p className="text-gray-400 text-sm mt-1 max-w-md mx-auto">
              Aucune demande en attente. Pour être suivi par un autre cardiologue, terminez d’abord le suivi actif
              (bouton <strong className="text-emerald-800">Fin de suivi</strong>).
            </p>
          ) : (
            <p className="text-gray-400 text-sm mt-1">
              Accédez à{' '}
              <button
                type="button"
                onClick={() => navigate('/trouver-cardiologue')}
                className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Trouver un cardiologue
              </button>
              {' '}pour envoyer votre première demande.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">

          {/* En attente */}
          {enAttente.length > 0 && (
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-3">
                ⏳ En attente ({enAttente.length})
              </p>
              <div className="space-y-3">
                {enAttente.map(d => (
                  <DemandeCard
                    key={d.id}
                    demande={d}
                    onAnnuler={async () => {
                      if (!window.confirm('Annuler cette demande en attente ?')) return;
                      try {
                        await assignationApi.annulerDemande(d.id);
                        await charger();
                      } catch {
                        setError('Impossible d’annuler la demande');
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Historique : masqué par défaut ; uniquement sans suivi actif */}
          {afficherHistorique && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setHistoriqueOuvert(o => !o)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left
                           text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                aria-expanded={historiqueOuvert}
              >
                <span>
                  Historique des demandes{' '}
                  <span className="font-normal text-slate-500">({autres.length})</span>
                </span>
                <span className="text-slate-400 shrink-0" aria-hidden>
                  {historiqueOuvert ? '▼' : '▶'}
                </span>
              </button>
              {historiqueOuvert && (
                <div className="px-4 pb-4 space-y-3 border-t border-slate-100 pt-4">
                  {autres.map(d => <DemandeCard key={d.id} demande={d}/>)}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const DemandeCard: React.FC<{
  demande:   Demande;
  onAnnuler?: () => void | Promise<void>;
}> = ({ demande, onAnnuler }) => {
  const sc = statutDemandeAffiche(demande);
  const uc = urgenceCfg[demande.urgence] ?? urgenceCfg.routine;
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden
      ${demande.statut === 'acceptee' ? 'border-green-200' :
        demande.statut === 'refusee'  ? 'border-red-200'   :
        demande.statut === 'annulee' && demande.motif_refus === 'fin_suivi'
          ? 'border-slate-200'
          : 'border-gray-100'}`}>

      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon statut */}
          <span className="text-2xl flex-shrink-0 mt-0.5">{sc.icon}</span>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <p className="font-bold text-slate-800 text-sm">
                Dr {demande.medecin_prenom} {demande.medecin_nom}
              </p>
              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${sc.bg}`}>
                {sc.label}
              </span>
            </div>

            <p className="text-xs text-violet-600 font-medium mt-0.5">{demande.specialite}</p>
            {demande.hopital && <p className="text-xs text-gray-400">🏥 {demande.hopital}</p>}

            {/* Urgence + date */}
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className={`flex items-center gap-1.5 text-xs font-semibold ${uc.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${uc.dot}`}/>
                {uc.label}
              </span>
              <span className="text-xs text-gray-400">
                {format(new Date(demande.created_at), 'dd MMM yyyy à HH:mm', { locale: fr })}
              </span>
            </div>

            {/* Motif */}
            <p className="text-sm text-gray-600 mt-2 leading-snug line-clamp-2">
              {demande.motif}
            </p>

            {/* Message refus */}
            {demande.statut === 'refusee' && (demande.message_refus || demande.motif_refus) && (
              <div className="mt-2 bg-red-50 border border-red-100 rounded-lg p-2.5">
                {demande.motif_refus && (
                  <p className="text-xs font-semibold text-red-700 mb-0.5">
                    Motif : {demande.motif_refus}
                  </p>
                )}
                {demande.message_refus && (
                  <p className="text-xs text-red-600">{demande.message_refus}</p>
                )}
              </div>
            )}

            {/* Antécédents (expandable) */}
            {demande.antecedents && (
              <button
                onClick={() => setExpanded(v => !v)}
                className="text-xs text-blue-500 hover:underline mt-1.5"
              >
                {expanded ? 'Masquer les antécédents ▲' : 'Voir les antécédents ▼'}
              </button>
            )}
            {expanded && demande.antecedents && (
              <p className="text-xs text-gray-500 mt-1 bg-gray-50 rounded-lg p-2.5">
                {demande.antecedents}
              </p>
            )}

            {demande.statut === 'en_attente' && onAnnuler && (
              <button
                type="button"
                onClick={() => void onAnnuler()}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-red-400
                           bg-red-50 px-3 py-2 text-xs font-bold text-red-900 shadow-sm
                           hover:bg-red-100 hover:border-red-500 transition-colors"
              >
                <TrashIcon className="w-4 h-4 shrink-0" />
                Annuler la demande
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MesDemandesPage;
