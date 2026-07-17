/**
 * ValidationsPage — gestion complète des demandes de validation de comptes cardiologues.
 * Chaque cardiologue en attente est présenté sous forme de carte détaillée.
 * Le motif de refus est saisi via un sélecteur inline (pas de window.prompt).
 */
import React, { useState, useCallback } from 'react';
import { adminApi }          from '../../api/admin.api';
import type { CardiologueEnAttente } from '../../types/admin.types';
import { useAutoRefresh }    from '../../hooks/useAutoRefresh';
import { format }            from 'date-fns';
import { fr }                from 'date-fns/locale';

const MOTIF_OPTIONS = [
  'Dossier incomplet',
  'Ordre médical invalide',
  'Hors zone géographique',
  'Spécialité non reconnue',
  'Autre',
];

// ─── Carte individuelle ───────────────────────────────────────────────────────

interface CardProps {
  cardio: CardiologueEnAttente;
  onDone: () => void;
}

const CardiologueCard: React.FC<CardProps> = ({ cardio, onDone }) => {
  const [showRefus,  setShowRefus]  = useState(false);
  const [motif,      setMotif]      = useState(MOTIF_OPTIONS[0]);
  const [processing, setProcessing] = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const handleValider = async () => {
    setProcessing(true);
    setError(null);
    try {
      await adminApi.traiterValidationCardiologue(cardio.id, 'accepte');
      onDone();
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        (e instanceof Error ? e.message : 'Action impossible');
      setError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleRefuser = async () => {
    if (!showRefus) { setShowRefus(true); return; }
    setProcessing(true);
    setError(null);
    try {
      await adminApi.traiterValidationCardiologue(cardio.id, 'refuse', motif);
      onDone();
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        (e instanceof Error ? e.message : 'Action impossible');
      setError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const dateInscription = format(new Date(cardio.created_at), 'dd MMMM yyyy', { locale: fr });

  return (
    <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden
                    hover:shadow-md transition-shadow duration-200">
      {/* Bande de statut */}
      <div className="h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300" />

      <div className="p-5">
        {/* Identité principale */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500
                          flex items-center justify-center text-white text-xl font-black shrink-0 shadow-sm">
            {cardio.prenom?.[0]?.toUpperCase()}{cardio.nom?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-black text-slate-900">
                Dr. {cardio.prenom} {cardio.nom}
              </h3>
              {cardio.titre && (
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200
                                 px-2 py-0.5 rounded-full">
                  {cardio.titre}
                </span>
              )}
              <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200
                               px-2 py-0.5 rounded-full">
                En attente
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{cardio.email}</p>
            {cardio.telephone && (
              <p className="text-xs text-slate-400">{cardio.telephone}</p>
            )}
          </div>
        </div>

        {/* Grille d'informations professionnelles */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <InfoBlock
            icon="🩺"
            label="Spécialité"
            value={cardio.specialite || 'Cardiologie'}
          />
          <InfoBlock
            icon="🏥"
            label="Ordre médical"
            value={cardio.ordre_medical || 'Non renseigné'}
          />
          {cardio.structure_nom && (
            <InfoBlock
              icon="🏢"
              label="Structure"
              value={`${cardio.structure_nom}${cardio.structure_type ? ` (${cardio.structure_type})` : ''}`}
            />
          )}
          {cardio.departement && (
            <InfoBlock
              icon="📍"
              label="Département"
              value={cardio.departement}
            />
          )}
          {cardio.annees_experience != null && (
            <InfoBlock
              icon="⏳"
              label="Expérience"
              value={`${cardio.annees_experience} an${cardio.annees_experience > 1 ? 's' : ''}`}
            />
          )}
          {cardio.langues && (
            <InfoBlock
              icon="🗣️"
              label="Langues"
              value={cardio.langues}
            />
          )}
        </div>

        {/* Date inscription */}
        <p className="mt-3 text-xs text-slate-400 flex items-center gap-1">
          <span>📅</span> Inscrit le {dateInscription}
        </p>

        {/* Zone de refus inline */}
        {showRefus && (
          <div className="mt-4 p-3 bg-red-50 rounded-xl border border-red-200 space-y-2">
            <p className="text-xs font-semibold text-red-700">Motif du refus</p>
            <select
              value={motif}
              onChange={e => setMotif(e.target.value)}
              className="w-full text-sm rounded-lg border border-red-200 bg-white px-3 py-2
                         focus:outline-none focus:ring-2 focus:ring-red-400 text-slate-700"
            >
              {MOTIF_OPTIONS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <button
              onClick={() => setShowRefus(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              ← Annuler le refus
            </button>
          </div>
        )}

        {/* Message d'erreur */}
        {error && (
          <p className="mt-3 text-xs font-medium text-red-600 bg-red-50 border border-red-200
                        rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* Boutons d'action */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={handleRefuser}
            disabled={processing}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl border transition-all
              disabled:opacity-50
              ${showRefus
                ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 shadow-sm shadow-red-200'
                : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
              }`}
          >
            {processing && showRefus ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Traitement…
              </span>
            ) : showRefus ? '✕ Confirmer le refus' : '✕ Refuser'}
          </button>
          <button
            onClick={handleValider}
            disabled={processing}
            className="flex-1 py-2.5 text-sm font-bold rounded-xl border transition-all
                       bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700
                       shadow-sm shadow-emerald-200 disabled:opacity-50"
          >
            {processing && !showRefus ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Validation…
              </span>
            ) : '✓ Valider le compte'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Bloc d'information ───────────────────────────────────────────────────────

interface InfoBlockProps { icon: string; label: string; value: string; }

const InfoBlock: React.FC<InfoBlockProps> = ({ icon, label, value }) => (
  <div className="bg-slate-50 rounded-xl p-3">
    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">
      {icon} {label}
    </p>
    <p className="text-xs font-semibold text-slate-700 truncate" title={value}>{value}</p>
  </div>
);

// ─── Page principale ──────────────────────────────────────────────────────────

const ValidationsPage: React.FC = () => {
  const [pending,  setPending]  = useState<CardiologueEnAttente[]>([]);
  const [loading,  setLoading]  = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCardiologuesEnAttente();
      setPending(res.data.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useAutoRefresh(charger);

  return (
    <div className="space-y-5 pb-10">

      {/* ══════════ HERO BANNIÈRE ══════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-rose-900
                      rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute -top-12 -right-12 w-60 h-60 bg-rose-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 left-10 w-44 h-44 bg-amber-500/10 rounded-full blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

        <div className="relative px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              {pending.length > 0
                ? <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                : <span className="w-2 h-2 rounded-full bg-emerald-400" />}
              <span className={`text-xs font-bold uppercase tracking-widest
                ${pending.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {pending.length > 0 ? `${pending.length} demande(s) en attente` : 'File de validation vide'}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">Validations</h1>
            <p className="text-sm text-slate-400">
              Vérification et validation des comptes cardiologues — HyperTrack
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`rounded-2xl px-5 py-3 text-center ring-1
              ${pending.length > 0
                ? 'bg-amber-500/20 ring-amber-500/40'
                : 'bg-emerald-500/15 ring-emerald-500/30'}`}>
              <p className={`text-2xl font-black leading-none
                ${pending.length > 0 ? 'text-amber-200' : 'text-emerald-300'}`}>
                {pending.length}
              </p>
              <p className={`text-[10px] font-bold uppercase tracking-wider mt-1
                ${pending.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                En attente
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full" />
            <p className="text-sm text-slate-500 font-medium">Chargement des demandes…</p>
          </div>
        </div>
      ) : pending.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200
                          flex items-center justify-center text-4xl mx-auto mb-4">
            ✅
          </div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">
            Toutes les demandes ont été traitées
          </h2>
          <p className="text-sm text-slate-500">
            Aucune inscription de cardiologue en attente de validation.
          </p>
          <p className="text-xs text-slate-400 mt-2">
            La page se rafraîchit automatiquement dès qu'une nouvelle demande arrive.
          </p>
        </div>
      ) : (
        <>
          {/* Bandeau d'information */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="text-sm font-bold text-amber-800">
                {pending.length} cardiologue{pending.length !== 1 ? 's' : ''} attendent votre validation
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                Vérifiez les informations professionnelles de chaque candidat avant de statuer.
                Un refus déclenche une notification automatique avec le motif indiqué.
              </p>
            </div>
          </div>

          {/* Grille de cartes */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {pending.map(c => (
              <CardiologueCard
                key={c.id}
                cardio={c}
                onDone={charger}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ValidationsPage;
