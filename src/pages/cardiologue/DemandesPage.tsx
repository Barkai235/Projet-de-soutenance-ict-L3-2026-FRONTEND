import React, { useState, useCallback, useEffect } from 'react';
import { assignationApi } from '../../api/assignation.api';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { format }         from 'date-fns';
import { fr }             from 'date-fns/locale';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';
import { useToast } from '../../contexts/ToastContext';

interface Demande {
  id:                   number;
  patient_id:           number;
  motif:                string;
  urgence:              'routine' | 'moderee' | 'urgente';
  antecedents:          string | null;
  statut:               string;
  created_at:           string;
  patient_nom:          string;
  patient_prenom:       string;
  patient_email:        string;
  patient_telephone:    string | null;
  patient_naissance:    string | null;
  niveau_risque:        string | null;
  antecedents_dossier:  string | null;
  groupe_sanguin:       string | null;
  nb_mesures:           number;
}

const COLORS = ['bg-teal-600','bg-teal-700','bg-cyan-600',
                'bg-emerald-600','bg-slate-600','bg-teal-500'];
const avatarColor = (n: string) => COLORS[n.charCodeAt(0) % COLORS.length];

const urgenceCfg = {
  urgente: { label: 'Urgente', bg: 'bg-red-100    text-red-700    border-red-300',    dot: 'bg-red-500',    icon: '🔴' },
  moderee: { label: 'Modérée', bg: 'bg-orange-100 text-orange-700 border-orange-300', dot: 'bg-orange-500', icon: '🟠' },
  routine: { label: 'Routine', bg: 'bg-green-100  text-green-700  border-green-300',  dot: 'bg-green-500',  icon: '🟢' },
};

const risqueCfg: Record<string, { label: string; bg: string }> = {
  tres_eleve: { label: 'Très élevé', bg: 'bg-red-50    text-red-700'    },
  eleve:      { label: 'Élevé',      bg: 'bg-orange-50 text-orange-700' },
  modere:     { label: 'Modéré',     bg: 'bg-yellow-50 text-yellow-700' },
  faible:     { label: 'Faible',     bg: 'bg-green-50  text-green-700'  },
};

interface CapacitePatients {
  patients_actuels: number;
  quota:            number;
  places_restantes: number;
}

function messageErreurApi(e: unknown): string {
  const ax = e as { response?: { data?: { message?: string } } };
  return ax.response?.data?.message ?? 'Une erreur est survenue. Réessayez.';
}

/* ── Modal confirmation acceptation ───────────────────────── */
const AcceptationModal: React.FC<{
  demande:   Demande;
  capacite:  CapacitePatients | null;
  onClose:   () => void;
  onConfirm: (id: number) => Promise<void>;
}> = ({ demande, capacite, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);
  const places = capacite?.places_restantes ?? null;
  const quotaPlein = places === 0;

  const handleConfirm = async () => {
    if (quotaPlein) return;
    setLoading(true);
    try {
      await onConfirm(demande.id);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,.55)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="acceptation-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5">
          <div className="flex items-center justify-between">
            <h2 id="acceptation-modal-title" className="text-white font-bold text-lg">
              Accepter la demande de suivi
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-emerald-100 hover:text-white text-xl leading-none"
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>
          <p className="text-emerald-100 text-sm mt-1">
            {demande.patient_prenom} {demande.patient_nom}
          </p>
        </div>
        <div className="p-5 space-y-4 text-sm text-slate-700">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Motif</p>
            <p className="text-sm leading-snug">{demande.motif}</p>
          </div>
          <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4">
            <li>Le patient sera ajouté à <strong>votre liste de patients suivis</strong>.</li>
            <li>Ses <strong>autres demandes en attente</strong> (vers d’autres cardiologues) seront <strong>annulées</strong>.</li>
            <li>La <strong>messagerie</strong> et les <strong>demandes de rendez-vous</strong> seront possibles entre vous deux.</li>
          </ul>
          {capacite != null && (
            <div
              className={`rounded-xl border px-3 py-2.5 text-xs ${
                quotaPlein
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : places === 1
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <p className="font-semibold">
                Capacité : {capacite.patients_actuels} / {capacite.quota} patient(s)
                {!quotaPlein && ` — ${places} place${places > 1 ? 's' : ''} restante${places > 1 ? 's' : ''}`}
              </p>
              {quotaPlein && (
                <p className="mt-1">
                  Vous ne pouvez pas accepter : quota atteint. Refusez la demande ou libérez une place avant.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="border-t border-gray-100 px-5 py-4 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading || quotaPlein}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm disabled:opacity-50 transition-colors"
          >
            {loading ? 'Acceptation…' : 'Confirmer l’acceptation'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Modal refus ──────────────────────────────────────────── */
const RefusModal: React.FC<{
  demande:  Demande;
  onClose:  () => void;
  onRefuse: (id: number, motif: string, msg?: string) => Promise<void>;
}> = ({ demande, onClose, onRefuse }) => {
  const [motif,   setMotif]   = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const motifOptions = [
    'Quota de patients atteint',
    'Hors spécialité',
    'Indisponible temporairement',
    'Patient nécessite un autre spécialiste',
    'Autre',
  ];

  const handleSubmit = async () => {
    if (!motif) return;
    setLoading(true);
    try {
      await onRefuse(demande.id, motif, message.trim() || undefined);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(15,23,42,.55)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-red-500 to-rose-600 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-bold text-lg">Refuser la demande</h2>
            <button onClick={onClose} className="text-red-200 hover:text-white text-xl">✕</button>
          </div>
          <p className="text-red-200 text-sm mt-1">
            Patient : {demande.patient_prenom} {demande.patient_nom}
          </p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Motif du refus <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {motifOptions.map(m => (
                <label key={m} className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="radio" name="motif" value={m}
                         checked={motif === m} onChange={() => setMotif(m)}
                         className="w-4 h-4 accent-red-600"/>
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{m}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Message au patient <span className="text-gray-400 font-normal">(optionnel)</span>
            </label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={3}
              placeholder="Vous pouvez orienter le patient vers un autre spécialiste…"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-red-400 resize-none
                         placeholder-gray-400"
            />
          </div>
        </div>
        <div className="border-t border-gray-100 px-5 py-4 flex gap-3">
          <button onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200
                             text-gray-600 font-semibold text-sm hover:bg-gray-50">
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={!motif || loading}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700
                       text-white font-semibold text-sm disabled:opacity-50 transition-colors"
          >
            {loading ? 'Refus en cours…' : 'Confirmer le refus'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Carte demande ────────────────────────────────────────── */
const DemandeCard: React.FC<{
  demande:               Demande;
  onDemanderAcceptation: (d: Demande) => void;
  onRefuser:             (d: Demande) => void;
}> = ({ demande, onDemanderAcceptation, onRefuser }) => {
  const [expanded, setExpanded] = useState(false);
  const uc = urgenceCfg[demande.urgence] ?? urgenceCfg.routine;
  const rc = demande.niveau_risque ? risqueCfg[demande.niveau_risque] : null;
  const initiales = `${demande.patient_prenom[0]}${demande.patient_nom[0]}`;

  // Calcul âge
  let age = '';
  if (demande.patient_naissance) {
    const diff = Date.now() - new Date(demande.patient_naissance).getTime();
    age = `${Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))} ans`;
  }

  return (
    <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden
      ${demande.urgence === 'urgente' ? 'border-red-200' :
        demande.urgence === 'moderee' ? 'border-orange-200' : 'border-gray-100'}`}>

      {/* Bandeau urgence */}
      <div className={`px-4 py-2 flex items-center justify-between
        ${demande.urgence === 'urgente' ? 'bg-red-50' :
          demande.urgence === 'moderee' ? 'bg-orange-50' : 'bg-gray-50'}`}>
        <span className={`text-xs font-bold flex items-center gap-1.5 px-2.5 py-1
                           rounded-full border ${uc.bg}`}>
          {uc.icon} {uc.label}
        </span>
        <span className="text-xs text-gray-400">
          {format(new Date(demande.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
        </span>
      </div>

      <div className="p-5">
        {/* Identité patient */}
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                           text-white font-bold text-base flex-shrink-0
                           ${avatarColor(demande.patient_nom)}`}>
            {initiales}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-slate-800">
              {demande.patient_prenom} {demande.patient_nom}
            </p>
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
              {age && <span className="text-xs text-gray-500">{age}</span>}
              {demande.groupe_sanguin && (
                <span className="text-xs text-gray-500">🩸 {demande.groupe_sanguin}</span>
              )}
              {rc && (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${rc.bg}`}>
                  {rc.label}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-x-3 mt-1">
              <span className="text-xs text-gray-400">{demande.patient_email}</span>
              {demande.patient_telephone &&
                <span className="text-xs text-gray-400">📞 {demande.patient_telephone}</span>}
            </div>
          </div>
          <div className="flex-shrink-0 text-right">
            <p className="text-2xl font-black text-slate-800">{demande.nb_mesures}</p>
            <p className="text-xs text-gray-400">mesures</p>
          </div>
        </div>

        {/* Motif */}
        <div className="bg-slate-50 rounded-xl p-3.5 mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Motif de consultation
          </p>
          <p className="text-sm text-gray-700 leading-snug">{demande.motif}</p>
        </div>

        {/* Antécédents */}
        {(demande.antecedents || demande.antecedents_dossier) && (
          <div className="mb-4">
            <button
              onClick={() => setExpanded(v => !v)}
              className="text-xs text-teal-600 hover:underline font-medium"
            >
              {expanded ? '▲ Masquer les antécédents' : '▼ Voir les antécédents'}
            </button>
            {expanded && (
              <div className="mt-2 space-y-2">
                {demande.antecedents && (
                  <div className="bg-teal-50 rounded-lg p-2.5">
                    <p className="text-xs font-semibold text-teal-800 mb-0.5">
                      Déclarés par le patient
                    </p>
                    <p className="text-xs text-teal-700">{demande.antecedents}</p>
                  </div>
                )}
                {demande.antecedents_dossier && (
                  <div className="bg-gray-50 rounded-lg p-2.5">
                    <p className="text-xs font-semibold text-gray-600 mb-0.5">
                      Dossier médical
                    </p>
                    <p className="text-xs text-gray-500">{demande.antecedents_dossier}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => onRefuser(demande)}
            className="flex-1 py-2.5 rounded-xl border border-red-200 text-red-600
                       font-semibold text-sm hover:bg-red-50 transition-colors"
          >
            ✕ Refuser
          </button>
          <button
            type="button"
            onClick={() => onDemanderAcceptation(demande)}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700
                       text-white font-semibold text-sm transition-colors shadow-sm"
          >
            ✓ Accepter la demande
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Page principale ─────────────────────────────────────── */
const DemandesPage: React.FC = () => {
  const toast = useToast();
  const [demandes,    setDemandes]    = useState<Demande[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [refusModal,     setRefusModal]     = useState<Demande | null>(null);
  const [acceptModal,   setAcceptModal]    = useState<Demande | null>(null);
  const [capacite,      setCapacite]       = useState<CapacitePatients | null>(null);
  const [successMsg,    setSuccessMsg]     = useState<string | null>(null);

  const chargerCapacite = useCallback(async () => {
    try {
      const res = await assignationApi.maCapacitePatients();
      setCapacite(res.data.data ?? null);
    } catch {
      setCapacite(null);
    }
  }, []);

  const charger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resDemandes] = await Promise.all([
        assignationApi.demandesEnAttente(),
        chargerCapacite(),
      ]);
      setDemandes(resDemandes.data.data);
    } catch {
      setError('Erreur lors du chargement des demandes');
    } finally {
      setLoading(false);
    }
  }, [chargerCapacite]);

  useEffect(() => {
    if (acceptModal) void chargerCapacite();
  }, [acceptModal, chargerCapacite]);

  useAutoRefresh(charger);

  const notify = (msg: string) => {
    toast.success(msg);
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const executerAcceptation = async (id: number) => {
    await assignationApi.accepterDemande(id);
    setAcceptModal(null);
    await charger();
    notify('Demande acceptée. Le patient est dans votre liste — messagerie et RDV sont possibles.');
  };

  const handleConfirmAcceptation = async (id: number) => {
    try {
      await executerAcceptation(id);
    } catch (e) {
      toast.error(messageErreurApi(e));
      await chargerCapacite();
    }
  };

  const handleRefuser = async (id: number, motif: string, msg?: string) => {
    try {
      await assignationApi.refuserDemande(id, { motif_refus: motif, message_refus: msg });
      setRefusModal(null);
      await charger();
      notify('Demande refusée. Le patient a été notifié.');
    } catch (e) {
      toast.error(messageErreurApi(e));
    }
  };

  // Trier: urgente → modérée → routine
  const sortedDemandes = [...demandes].sort((a, b) => {
    const prio = { urgente: 0, moderee: 1, routine: 2 };
    return (prio[a.urgence] ?? 2) - (prio[b.urgence] ?? 2);
  });

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <CardiologueSectionHero variant="demandes" />

      <SuiviWorkflowBanner variant="cardio-demandes" />

      <div className="workspace-header border-slate-200/80 bg-white">
        <div>
          <h1 className="workspace-title">File d’attente</h1>
          <p className="workspace-subtitle">
            {loading ? '…' : (
              demandes.length === 0
                ? 'Aucune demande en attente'
                : `${demandes.length} demande(s) · tri par urgence`
            )}
          </p>
          {!loading && capacite != null && (
            <p className="text-xs text-slate-500 mt-2 font-medium">
              Votre liste :{' '}
              <span className="text-teal-700">
                {capacite.patients_actuels} / {capacite.quota} patients
              </span>
              {capacite.places_restantes === 0 ? (
                <span className="text-red-600 ml-1">— Quota complet (impossible d’accepter sans libérer une place)</span>
              ) : (
                <span className="text-slate-600 ml-1">
                  ({capacite.places_restantes} place{capacite.places_restantes > 1 ? 's' : ''} disponible
                  {capacite.places_restantes > 1 ? 's' : ''})
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800
                         px-4 py-3 rounded-xl text-sm font-medium">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-slate-800 border-t-transparent
                           rounded-full animate-spin"/>
        </div>
      ) : demandes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200
                         p-14 text-center">
          <p className="text-5xl mb-3">📭</p>
          <p className="text-gray-500 font-semibold">Aucune demande en attente</p>
          <p className="text-gray-400 text-sm mt-1">
            Les nouvelles demandes de patients apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDemandes.map(d => (
            <DemandeCard
              key={d.id}
              demande={d}
              onDemanderAcceptation={d => setAcceptModal(d)}
              onRefuser={d => setRefusModal(d)}
            />
          ))}
        </div>
      )}

      {acceptModal && (
        <AcceptationModal
          demande={acceptModal}
          capacite={capacite}
          onClose={() => setAcceptModal(null)}
          onConfirm={handleConfirmAcceptation}
        />
      )}

      {refusModal && (
        <RefusModal
          demande={refusModal}
          onClose={() => setRefusModal(null)}
          onRefuse={handleRefuser}
        />
      )}
    </div>
  );
};

export default DemandesPage;
