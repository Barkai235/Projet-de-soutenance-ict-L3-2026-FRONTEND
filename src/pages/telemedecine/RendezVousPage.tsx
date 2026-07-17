import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { rendezVousApi }  from '../../api/rendezVous.api';
import { assignationApi } from '../../api/assignation.api';
import TrashIcon          from '../../components/ui/TrashIcon';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';
import { useAuthStore }   from '../../store/auth.store';
import { useToast } from '../../contexts/ToastContext';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';

interface RDV {
  id:             number;
  patient_nom:    string;
  patient_prenom: string;
  medecin_nom:    string;
  medecin_prenom: string;
  date_rdv:       string;
  statut:         'en_attente' | 'confirme' | 'annule' | 'termine';
  type:           'video' | 'telephonique' | 'cabinet';
  motif:          string;
  compte_rendu?:  string;
}

/* Cardiologue enrichi (vient de assignationApi) */
interface Cardiologue {
  id:             number;
  nom:            string;
  prenom:         string;
  email:          string;
  specialite:     string;
  hopital?:       string;
  ville?:         string;
  disponible?:    number;
  note_moyenne?:  number;
  nb_patients?:   number;
  quota_patients?:number;
}

/* Cardiologue assigné (simplifié) */
interface MonCardiologue {
  id:         number;
  nom:        string;
  prenom:     string;
  specialite: string;
  hopital?:   string;
}

const statutBadge: Record<string, { cls: string; label: string }> = {
  en_attente: { cls: 'bg-amber-50 text-amber-700 border border-amber-200', label: 'En attente'  },
  confirme:   { cls: 'bg-emerald-50   text-emerald-700   border border-emerald-200',   label: 'Confirmé ✓' },
  annule:     { cls: 'bg-red-50   text-red-700   border border-red-200',   label: 'Annulé'     },
  termine:    { cls: 'bg-gray-100 text-gray-500  border border-gray-200',  label: 'Terminé'    },
};

/** RDV retirables de l’historique patient (pas les confirmés à venir) */
const peutSupprimerHistoriquePatient = (s: string) =>
  ['en_attente', 'annule', 'termine'].includes(s);

const typeLabel: Record<string, string> = {
  video:        '🎥 Vidéo',
  telephonique: '📞 Téléphonique',
  cabinet:      '🏥 Cabinet',
};

const TYPES: Array<{ val: 'video' | 'cabinet'; label: string; desc: string }> = [
  { val: 'video',   label: '🎥 Vidéo',  desc: 'Consultation en visioconférence' },
  { val: 'cabinet', label: '🏥 Cabinet', desc: 'Consultation en présentiel' },
];

const AVATAR_COLORS = [
  'bg-violet-500','bg-purple-600','bg-indigo-500',
  'bg-blue-500','bg-teal-500','bg-pink-500',
];
const avatarColor = (n: string) => AVATAR_COLORS[n.charCodeAt(0) % AVATAR_COLORS.length];

interface FormData {
  cardiologue_id: string;
  date_rdv:       string;
  type:           'video' | 'cabinet';
  motif:          string;
}

const StepIndicator: React.FC<{ step: number; labels: string[] }> = ({ step, labels }) => (
  <div className="flex items-center gap-1 sm:gap-2 mb-8 px-0.5">
    {labels.map((lbl, i) => {
      const n = i + 1;
      return (
        <React.Fragment key={n}>
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm font-extrabold shadow-sm transition-all
              ${step > n
                ? 'bg-emerald-600 text-white shadow-emerald-600/25'
                : step === n
                  ? 'bg-emerald-600 text-white ring-4 ring-emerald-200/80 shadow-md scale-105'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'}`}
            >
              {step > n ? '✓' : n}
            </div>
            <span
              className={`text-[10px] font-semibold hidden sm:block text-center max-w-[5.5rem] leading-tight
              ${step === n ? 'text-emerald-800' : 'text-slate-400'}`}
            >
              {lbl}
            </span>
          </div>
          {n < labels.length && (
            <div
              className={`flex-1 h-1 rounded-full mb-5 sm:mb-6 mx-0.5 transition-colors ${
                step > n ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

const RendezVousPage: React.FC = () => {
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const { user }     = useAuthStore();
  const role         = user?.role ?? '';
  const toast        = useToast();

  const [rdvList,        setRdvList]        = useState<RDV[]>([]);
  const [monCardiologue, setMonCardiologue] = useState<MonCardiologue | null>(null);
  /** Patient : savoir si l’état d’assignation a été chargé (pour afficher le blocage RDV) */
  const [assignationPatientPret, setAssignationPatientPret] = useState(role !== 'patient');
  const [loading,        setLoading]        = useState(true);
  const [submitting,     setSubmitting]     = useState(false);
  const [error,          setError]          = useState<string | null>(null);
  const [success,        setSuccess]        = useState<string | null>(null);
  const [step,           setStep]           = useState(1);
  const [form, setForm] = useState<FormData>({
    cardiologue_id: '',
    date_rdv:       '',
    type:           'video',
    motif:          '',
  });

  const charger = useCallback(() => {
    setLoading(true);
    rendezVousApi.listerPatient()
      .then(res => setRdvList(res.data.data ?? []))
      .catch(() => setRdvList([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    charger();
    if (role === 'patient') {
      setAssignationPatientPret(false);
      assignationApi
        .monCardiologue()
        .then(res => setMonCardiologue(res.data.data ?? null))
        .catch(() => setMonCardiologue(null))
        .finally(() => setAssignationPatientPret(true));
    } else {
      setAssignationPatientPret(true);
    }
  }, [charger, pathname, role]);

  useEffect(() => {
    if (role !== 'patient' || !monCardiologue || form.cardiologue_id) return;
    setForm(f => ({ ...f, cardiologue_id: String(monCardiologue.id) }));
  }, [role, monCardiologue, form.cardiologue_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (role === 'patient' && !monCardiologue) {
      setError('Vous devez être suivi par un cardiologue avant de prendre un rendez-vous.');
      return;
    }
    if (!form.cardiologue_id || !form.date_rdv || !form.motif.trim()) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    setSubmitting(true);
    try {
      await rendezVousApi.creer({
        cardiologue_id: Number(form.cardiologue_id),
        date_rdv:       form.date_rdv,
        type:           form.type,
        motif:          form.motif,
      });
      toast.success('Demande de rendez-vous envoyée avec succès.');
      setSuccess('Demande de rendez-vous envoyée avec succès !');
      setForm({ cardiologue_id: '', date_rdv: '', type: 'video', motif: '' });
      setStep(1);
      charger();
    } catch {
      setError('Erreur lors de la création du rendez-vous.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnnuler = async (id: number) => {
    try {
      await rendezVousApi.annuler(id);
      toast.success('Rendez-vous annulé.');
      charger();
    } catch { /* silencieux */ }
  };

  const handleSupprimerHistorique = async (id: number) => {
    try {
      await rendezVousApi.supprimer(id);
      toast.success('Rendez-vous retiré de l’historique.');
      charger();
    } catch {
      setError('Impossible de retirer ce rendez-vous.');
    }
  };

  const handleSupprimerTousHistorique = async () => {
    if (!window.confirm(
      'Retirer de votre historique tous les rendez-vous éligibles ? Cette action est irréversible.'
    )) return;
    try {
      await rendezVousApi.supprimerTous();
      toast.success('Historique mis à jour.');
      charger();
    } catch {
      setError('Impossible de tout supprimer pour le moment.');
    }
  };

  const handleRejoindre = async (id: number) => {
    try {
      const res = await rendezVousApi.rejoindre(id);
      navigate(`/rendez-vous/${id}/appel`, { state: res.data.data });
    } catch {
      setError('Impossible de rejoindre la consultation.');
    }
  };

  /**
   * Uniquement le cardiologue assigné (pas de choix tant qu’il n’y a pas de suivi actif).
   */
  const cardiologuesPrioritises = useMemo((): Cardiologue[] => {
    if (!monCardiologue) return [];
    return [
      {
        id: monCardiologue.id,
        nom: monCardiologue.nom,
        prenom: monCardiologue.prenom,
        email: '',
        specialite: monCardiologue.specialite,
        hopital: monCardiologue.hopital,
        ville: '',
        disponible: 1,
      },
    ];
  }, [monCardiologue]);

  const cardiologueChoisi = useMemo(
    () => cardiologuesPrioritises.find(c => String(c.id) === form.cardiologue_id),
    [cardiologuesPrioritises, form.cardiologue_id]
  );

  const rdvHero =
    role === 'patient'
      ? 'from-emerald-600 to-teal-800'
      : 'from-teal-700 to-emerald-900';
  const rdvHeroSub = role === 'patient' ? 'text-emerald-100' : 'text-teal-100';

  return (
    <div className="space-y-7">

      {/* ── En-tête télémédecine ───────────────────────────── */}
      <div
        className={`relative bg-gradient-to-br ${rdvHero} rounded-3xl p-6 sm:p-7 overflow-hidden shadow-xl ring-1 ring-white/10`}
      >
        <div className="absolute -right-12 -top-16 w-48 h-48 bg-white/[0.07] rounded-full blur-2xl" />
        <div className="absolute -left-8 bottom-0 w-32 h-32 bg-black/10 rounded-full" />
        <div className="absolute right-1/4 top-3 h-1 w-24 rounded-full bg-white/15" />
        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70 mb-2">Télémédecine</p>
          <h1 className="text-white text-2xl sm:text-[1.65rem] font-black tracking-tight leading-tight">
            Rendez-vous & visio
          </h1>
          <p className={`${rdvHeroSub} text-sm mt-2 max-w-xl leading-relaxed`}>
            {role === 'patient'
              ? assignationPatientPret && !monCardiologue
                ? 'Les demandes de RDV sont possibles une fois votre suivi accepté.'
                : 'Planifiez une consultation (cabinet ou visioconférence) avec votre cardiologue assigné.'
              : 'Agenda et demandes de vos patients.'}
          </p>
        </div>
      </div>

      {/* Formulaire 3 étapes (patient uniquement, si suivi actif) */}
      {role === 'patient' && (
        <>
          {!assignationPatientPret ? (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-md ring-1 ring-slate-100/80 p-10 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3"/>
              <p className="text-sm text-gray-500 font-medium">Vérification de votre suivi…</p>
            </div>
          ) : !monCardiologue ? (
            <div className="bg-gradient-to-br from-amber-50/90 to-white rounded-3xl border border-amber-100/80 shadow-md ring-1 ring-amber-100/50 p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <p className="text-4xl shrink-0">ℹ️</p>
                <div className="flex-1 min-w-0 space-y-2">
                  <h2 className="text-base font-bold text-gray-900">Rendez-vous après acceptation du suivi</h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Vous ne pouvez pas demander de rendez-vous tant qu’un cardiologue ne vous a pas accepté en suivi.
                    Envoyez une demande ou consultez l’état de vos demandes.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('/trouver-cardiologue')}
                      className="inline-flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700
                                 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                    >
                      Trouver un cardiologue
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/mes-demandes')}
                      className="inline-flex items-center justify-center rounded-xl border-2 border-gray-200
                                 hover:border-gray-300 bg-gray-50 text-gray-800 text-sm font-semibold px-4 py-2.5 transition-colors"
                    >
                      Mes demandes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
        <div className="bg-white rounded-3xl border border-slate-100/90 shadow-md ring-1 ring-slate-100/70 p-6 sm:p-7">
          <SuiviWorkflowBanner variant="patient-rdv-actif" className="mb-5 -mt-1" />
          <div className="flex items-start gap-3 mb-1">
            <span className="text-2xl leading-none mt-0.5" aria-hidden>📋</span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Nouvelle demande</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-lg">
                Envoyée à votre cardiologue assigné. Choisissez la date, le type (cabinet ou visio) puis le motif.
              </p>
            </div>
          </div>
          <div className="h-px bg-gradient-to-r from-emerald-100 via-slate-100 to-transparent my-5" />

          <StepIndicator
            step={step}
            labels={['Cardiologue', 'Date & type', 'Confirmation']}
          />

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3
                            rounded-xl text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3
                            rounded-xl text-sm font-medium">
              ✅ {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* ── Étape 1 — Cardiologue assigné ─────────── */}
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500 font-medium">
                  Cardiologue responsable de votre suivi
                </p>

                {cardiologuesPrioritises.length === 0 ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center">
                    <p className="text-4xl mb-2">👨‍⚕️</p>
                    <p className="text-gray-600 font-semibold text-sm">Impossible de charger votre cardiologue</p>
                    <button
                      type="button"
                      onClick={() => navigate('/mes-demandes')}
                      className="mt-3 text-xs font-semibold text-emerald-600 hover:underline"
                    >
                      Voir mes demandes →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {cardiologuesPrioritises.map(c => {
                      const isMon = monCardiologue?.id === c.id;
                      const dispo = Number(c.disponible) !== 0;
                      const isSelected = form.cardiologue_id === String(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setForm({ ...form, cardiologue_id: String(c.id) })}
                          className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left
                                      transition-all
                            ${isSelected
                              ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                              : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'}`}
                        >
                          {/* Avatar */}
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center
                                          text-white font-bold text-sm flex-shrink-0
                                          ${avatarColor(c.nom)}`}>
                            {c.prenom[0]}{c.nom[0]}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-gray-900 text-sm">
                                Dr. {c.prenom} {c.nom}
                              </p>
                              {isMon && (
                                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700
                                                 px-2 py-0.5 rounded-full">
                                  Mon cardiologue
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-purple-600 font-medium mt-0.5">
                              {c.specialite}
                            </p>
                            {c.hopital && (
                              <p className="text-xs text-gray-400 mt-0.5">🏥 {c.hopital}</p>
                            )}
                            {c.ville && (
                              <p className="text-xs text-gray-400">📍 {c.ville}</p>
                            )}
                          </div>

                          {/* Disponibilité + sélection */}
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full
                              ${dispo
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-gray-100 text-gray-500'}`}>
                              {dispo ? '● Disponible' : '○ Complet'}
                            </span>
                            {isSelected && (
                              <span className="text-emerald-600 text-lg font-bold">✓</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!form.cardiologue_id}
                  onClick={() => setStep(2)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50
                             text-white font-semibold py-2.5 rounded-xl transition-colors"
                >
                  Suivant →
                </button>
              </div>
            )}

            {/* ── Étape 2 — Date, heure et type ────────────── */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500 font-medium">
                  Choisissez la date et le type de consultation
                </p>

                {cardiologueChoisi && (
                  <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 rounded-xl">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center
                                    text-white font-bold text-sm flex-shrink-0
                                    ${avatarColor(cardiologueChoisi.nom)}`}>
                      {cardiologueChoisi.prenom[0]}{cardiologueChoisi.nom[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-emerald-800 text-sm">
                        Dr. {cardiologueChoisi.prenom} {cardiologueChoisi.nom}
                      </p>
                      <p className="text-xs text-emerald-500">{cardiologueChoisi.specialite}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-emerald-500 hover:text-emerald-700 text-xs font-semibold flex-shrink-0"
                    >
                      Changer
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Date et heure <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={form.date_rdv}
                    onChange={e => setForm({ ...form, date_rdv: e.target.value })}
                    required
                    min={new Date().toISOString().slice(0, 16)}
                    className="rounded-xl border border-gray-300 px-3 py-2.5 text-sm
                               focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Type de consultation <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {TYPES.map(t => (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setForm({ ...form, type: t.val })}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border text-left
                                    transition-all
                          ${form.type === t.val
                            ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                            : 'border-gray-200 hover:border-emerald-300'}`}
                      >
                        <span className="text-xl">{t.label.split(' ')[0]}</span>
                        <div>
                          <p className="font-semibold text-sm text-gray-800">
                            {t.label.split(' ').slice(1).join(' ')}
                          </p>
                          <p className="text-xs text-gray-400">{t.desc}</p>
                        </div>
                        {form.type === t.val && (
                          <span className="ml-auto text-emerald-600 font-bold">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700
                               font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    ← Retour
                  </button>
                  <button
                    type="button"
                    disabled={!form.date_rdv}
                    onClick={() => setStep(3)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50
                               text-white font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    Suivant →
                  </button>
                </div>
              </div>
            )}

            {/* ── Étape 3 — Motif et confirmation ──────────── */}
            {step === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500 font-medium">
                  Décrivez votre motif et confirmez la demande
                </p>

                {/* Récapitulatif */}
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide mb-1">
                    Récapitulatif
                  </p>
                  {cardiologueChoisi && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Cardiologue</span>
                      <span className="font-bold text-gray-800">
                        Dr. {cardiologueChoisi.prenom} {cardiologueChoisi.nom}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Date</span>
                    <span className="font-bold text-gray-800">
                      {form.date_rdv
                        ? new Date(form.date_rdv).toLocaleString('fr-FR', {
                            weekday: 'short', day: 'numeric', month: 'long',
                            hour: '2-digit', minute: '2-digit',
                          })
                        : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Type</span>
                    <span className="font-bold text-gray-800">{typeLabel[form.type]}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Motif de consultation <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.motif}
                    onChange={e => setForm({ ...form, motif: e.target.value })}
                    required
                    rows={3}
                    placeholder="Décrivez votre motif de consultation…"
                    className="rounded-xl border border-gray-300 px-3 py-2.5 text-sm
                               focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700
                               font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    ← Retour
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !form.motif.trim()}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60
                               text-white font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    {submitting ? 'Envoi…' : '✓ Confirmer la demande'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
          )}
        </>
      )}

      {/* ── Liste des RDV ─────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-emerald-100/70 shadow-md ring-1 ring-emerald-50/60 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-emerald-100/50 bg-gradient-to-r from-emerald-50/40 to-transparent flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-lg shadow-sm text-white" aria-hidden>
              📋
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Mes rendez-vous</h2>
              <p className="text-[11px] text-slate-500 font-medium">Statut, visio et historique</p>
            </div>
          </div>
          {role === 'patient' && rdvList.length >= LISTE_BULK_SUPPRESSION_MIN && (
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

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"/>
          </div>
        ) : rdvList.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <p className="text-4xl mb-3">📅</p>
            <p className="text-gray-500 font-semibold text-sm">Aucun rendez-vous pour le moment</p>
            <p className="text-xs text-gray-400 mt-1">
              {role === 'patient' && assignationPatientPret && !monCardiologue
                ? 'Après acceptation en suivi, vous pourrez demander un rendez-vous depuis cette page.'
                : 'Utilisez le formulaire ci-dessus pour en demander un'}
            </p>
          </div>
        ) : (
          <div className="p-4 sm:p-5 space-y-3">
            {rdvList.map(rdv => {
              const s = statutBadge[rdv.statut];
              const d = new Date(rdv.date_rdv);
              return (
                <div
                  key={rdv.id}
                  className="flex flex-col sm:flex-row sm:items-stretch gap-4 rounded-2xl border border-slate-100 bg-slate-50/40 px-4 py-4 sm:px-5 hover:border-emerald-200/60 hover:bg-white hover:shadow-sm transition-all"
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Date */}
                    <div className="text-center w-14 shrink-0 rounded-xl bg-white border border-slate-100 py-2 shadow-sm">
                      <p className="text-xl font-black text-emerald-600 leading-none tabular-nums">{d.getDate()}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide mt-1">
                        {d.toLocaleDateString('fr-FR', { month: 'short' })}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 font-semibold tabular-nums">
                        {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm ${avatarColor(rdv.medecin_nom)}`}>
                      {rdv.medecin_prenom[0]}{rdv.medecin_nom[0]}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[11px] px-2.5 py-1 rounded-lg font-bold ${s?.cls ?? ''}`}>
                          {s?.label ?? rdv.statut}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{typeLabel[rdv.type] ?? rdv.type}</span>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">
                        Dr. {rdv.medecin_prenom} {rdv.medecin_nom}
                      </p>
                      {rdv.motif && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{rdv.motif}</p>
                      )}
                      {rdv.compte_rendu && (
                        <div className="mt-2.5 p-3 bg-white rounded-xl border border-slate-100">
                          <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Compte rendu</p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rdv.compte_rendu}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0 sm:min-w-[11rem] border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4">
                    {rdv.statut === 'confirme' && rdv.type === 'video' && (
                      <button
                        type="button"
                        onClick={() => handleRejoindre(rdv.id)}
                        className="flex-1 sm:flex-none px-3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm shadow-emerald-600/20"
                      >
                        🎥 Rejoindre la visio
                      </button>
                    )}
                    {(rdv.statut === 'en_attente' || rdv.statut === 'confirme') && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Annuler ce rendez-vous ?')) handleAnnuler(rdv.id);
                        }}
                        className="flex-1 sm:flex-none px-3 py-2.5 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-colors"
                      >
                        Annuler
                      </button>
                    )}
                    {role === 'patient' && peutSupprimerHistoriquePatient(rdv.statut) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Retirer ce rendez-vous de votre historique ?'))
                            handleSupprimerHistorique(rdv.id);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border-2 border-red-300 bg-red-50 text-xs font-bold text-red-900 hover:bg-red-100 transition-colors"
                      >
                        <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RendezVousPage;
