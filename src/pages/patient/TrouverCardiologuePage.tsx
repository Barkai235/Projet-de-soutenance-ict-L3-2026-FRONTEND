import React, { useState, useCallback } from 'react';
import { useNavigate }      from 'react-router-dom';
import { assignationApi }  from '../../api/assignation.api';
import { useAutoRefresh }  from '../../hooks/useAutoRefresh';
import { useAuthStore }    from '../../store/auth.store';
import { useToast }        from '../../contexts/ToastContext';

/* ── Types ──────────────────────────────────────────────── */
interface Cardiologue {
  id:               number;
  nom:              string;
  prenom:           string;
  email:            string;
  telephone:        string | null;
  photo_profil:     string | null;
  specialite:       string;
  hopital:          string;
  ville:            string;
  biography:        string;
  quota_patients:   number;
  note_moyenne:     number;
  nb_patients:      number;
  disponible:       number;
  a_demande_active: number;
  accepte_nouvelles_demandes?: number;
  titre?:                 string;
  annees_experience?:     number;
  langues?:               string;
  jours_consultation?:    string;
  heure_debut?:           string;
  heure_fin?:             string;
  duree_consultation?:    number;
  max_patients_jour?:     number;
  accepte_video?:         boolean | number;
  departement?:           string;
  structure_nom?:         string;
  structure_type?:        string;
  ordre_medical?:         string;
  tarif_fcfa?:            number | null;
}

/* ── Couleurs avatar déterministes ──────────────────────── */
const COLORS = ['bg-emerald-600', 'bg-teal-600', 'bg-teal-500',
                'bg-cyan-600', 'bg-emerald-500', 'bg-teal-700'];
const avatarColor = (n: string) => COLORS[n.charCodeAt(0) % COLORS.length];

const urgenceCfg = {
  routine:  { label: 'Routine',  bg: 'bg-green-50  text-green-700  border-green-200',  dot: 'bg-green-500'  },
  moderee:  { label: 'Modérée',  bg: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
  urgente:  { label: 'Urgente',  bg: 'bg-red-50    text-red-700    border-red-200',    dot: 'bg-red-500'    },
};

const STRUCTURE_TYPE_LABELS: Record<string, string> = {
  hopital_public:  'Hôpital public',
  clinique_privee: 'Clinique privée',
  cabinet_liberal: 'Cabinet libéral',
  centre_sante:    'Centre de santé',
};

const libelleStructureType = (raw?: string | null) => {
  if (!raw) return '';
  return STRUCTURE_TYPE_LABELS[raw] ?? raw.replace(/_/g, ' ');
};

const formatHeure = (t?: string | null) => {
  if (!t) return '';
  const s = String(t);
  return s.length >= 5 ? s.slice(0, 5) : s;
};

const accepteVideoOui = (v: boolean | number | undefined) =>
  v === true || v === 1 || String(v) === '1';

/* ─────────────────────────────────────────────────────────
   Modal — Détail du cardiologue
───────────────────────────────────────────────────────── */
const InfoModal: React.FC<{
  cardiologue: Cardiologue;
  onClose:     () => void;
  onDemande:   () => void;
}> = ({ cardiologue, onClose, onDemande }) => {
  const disponible  = Number(cardiologue.disponible) === 1;
  const hasDemande  = Number(cardiologue.a_demande_active) === 1;
  const accepteNouv = Number(cardiologue.accepte_nouvelles_demandes) !== 0;
  const remplissage = cardiologue.quota_patients > 0
    ? Math.round((cardiologue.nb_patients / cardiologue.quota_patients) * 100)
    : 0;

  const infoRow = (label: string, value?: string | number | null) =>
    value !== undefined && value !== null && value !== '' ? (
      <div className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
        <span className="text-xs font-semibold text-gray-400 w-36 flex-shrink-0 pt-0.5 uppercase tracking-wide">
          {label}
        </span>
        <span className="text-sm text-gray-800 font-medium flex-1">{String(value)}</span>
      </div>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(15,23,42,.55)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh]
                      overflow-y-auto flex flex-col">

        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 flex-shrink-0">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center
                             text-white font-bold text-lg flex-shrink-0 shadow-md
                             ${avatarColor(cardiologue.nom)}`}>
              {cardiologue.prenom[0]}{cardiologue.nom[0]}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-white font-black text-lg leading-tight">
                Dr {cardiologue.prenom} {cardiologue.nom}
              </h2>
              {cardiologue.titre && (
                <p className="text-emerald-100 text-sm">{cardiologue.titre}</p>
              )}
              <p className="text-emerald-50 font-semibold text-sm mt-0.5">
                {cardiologue.specialite}
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full
                  ${disponible
                    ? 'bg-emerald-400/30 text-emerald-100 border border-emerald-400/40'
                    : 'bg-gray-400/30 text-gray-200 border border-gray-400/40'}`}>
                  {disponible ? '● Disponible' : '○ Complet'}
                </span>
                {accepteVideoOui(cardiologue.accepte_video) && (
                  <span className="text-xs bg-teal-400/30 text-teal-100 border border-teal-400/40
                                   px-2 py-0.5 rounded-full font-semibold">
                    🎥 Téléconsultation
                  </span>
                )}
              </div>
            </div>
            <button onClick={onClose}
                    className="text-emerald-200 hover:text-white transition-colors text-xl flex-shrink-0">
              ✕
            </button>
          </div>
        </div>

        {/* Corps — données d’inscription / carrière (pas e-mail ni téléphone) */}
        <div className="p-5 space-y-5 flex-1">

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-3">
              Parcours et qualifications
            </p>
            <div>
              {infoRow('Spécialité', cardiologue.specialite)}
              {infoRow('Titre professionnel', cardiologue.titre)}
              {infoRow('Années d’expérience', cardiologue.annees_experience != null
                ? `${cardiologue.annees_experience} ans`
                : null)}
              {infoRow('Langues parlées', cardiologue.langues)}
              {infoRow('N° / ordre (inscription)', cardiologue.ordre_medical)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
              Structure et lieu d’exercice
            </p>
            <div>
              {infoRow('Type de structure', libelleStructureType(cardiologue.structure_type))}
              {infoRow('Nom de la structure', cardiologue.structure_nom)}
              {infoRow('Adresse professionnelle', cardiologue.hopital)}
              {infoRow('Service / département', cardiologue.departement)}
              {infoRow('Ville d’exercice', cardiologue.ville)}
            </div>
          </div>

          {cardiologue.biography ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <p className="text-xs font-bold text-emerald-800 mb-1.5">📝 Présentation professionnelle</p>
              <p className="text-sm text-emerald-900 leading-relaxed whitespace-pre-wrap">
                {cardiologue.biography}
              </p>
            </div>
          ) : null}

          {(cardiologue.jours_consultation ||
            cardiologue.heure_debut ||
            cardiologue.duree_consultation != null ||
            cardiologue.max_patients_jour != null) && (
            <div className="bg-teal-50 border border-teal-100 rounded-xl p-4">
              <p className="text-xs font-bold text-teal-800 uppercase tracking-wide mb-3">
                🗓️ Organisation des consultations (inscription)
              </p>
              <div>
                {infoRow('Jours de consultation', cardiologue.jours_consultation)}
                {infoRow('Plage horaire', cardiologue.heure_debut && cardiologue.heure_fin
                  ? `${formatHeure(cardiologue.heure_debut)} – ${formatHeure(cardiologue.heure_fin)}`
                  : null)}
                {infoRow('Durée d’une consultation', cardiologue.duree_consultation
                  ? `${cardiologue.duree_consultation} min`
                  : null)}
                {infoRow('Patients max. / jour', cardiologue.max_patients_jour)}
              </div>
            </div>
          )}

          <div className="bg-violet-50 border border-violet-100 rounded-xl p-4">
            <p className="text-xs font-bold text-violet-800 uppercase tracking-wide mb-3">
              Pratique sur la plateforme
            </p>
            <div>
              {infoRow(
                'Téléconsultation',
                accepteVideoOui(cardiologue.accepte_video) ? 'Acceptée' : 'Non proposée'
              )}
              {infoRow(
                'Honoraires indicatifs',
                cardiologue.tarif_fcfa != null && Number(cardiologue.tarif_fcfa) > 0
                  ? `${Number(cardiologue.tarif_fcfa).toLocaleString('fr-FR')} FCFA`
                  : null
              )}
            </div>
          </div>

          <div className="flex gap-3">
            {Number(cardiologue.note_moyenne) > 0 && (
              <div className="flex-1 bg-amber-50 border border-amber-100 rounded-xl p-3 text-center">
                <div className="flex items-center justify-center gap-0.5 mb-1">
                  {[1,2,3,4,5].map(i => (
                    <span key={i} className={`text-lg ${i <= Math.round(cardiologue.note_moyenne) ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
                <p className="text-xs text-amber-600 font-semibold">{cardiologue.note_moyenne} / 5</p>
              </div>
            )}
            <div className="flex-1 bg-gray-50 border border-gray-100 rounded-xl p-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>{cardiologue.nb_patients} / {cardiologue.quota_patients} patients suivis</span>
                <span className={`font-bold ${remplissage >= 90 ? 'text-red-500' : ''}`}>
                  {remplissage}%
                </span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all
                  ${remplissage >= 90 ? 'bg-red-400' : remplissage >= 70 ? 'bg-orange-400' : 'bg-teal-400'}`}
                  style={{ width: `${Math.min(remplissage, 100)}%` }} />
              </div>
              <p className="text-xs text-gray-400 mt-1">Quota de suivi sur HyperTrack</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed px-0.5">
            E-mail et téléphone du praticien ne sont pas affichés ici : vous pourrez échanger avec lui
            depuis la messagerie après acceptation de votre demande de suivi.
          </p>
        </div>

        {/* Footer actions */}
        <div className="border-t border-gray-100 px-5 py-4 flex gap-3 flex-shrink-0">
          <button onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200
                             text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors">
            Fermer
          </button>
          {hasDemande ? (
            <div className="flex-1 py-2.5 rounded-xl bg-amber-50 border border-amber-200
                             text-amber-700 font-semibold text-sm text-center">
              ⏳ Demande en attente
            </div>
          ) : !accepteNouv ? (
            <div className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-500
                             font-semibold text-sm text-center">
              Ne prend pas de nouvelles demandes
            </div>
          ) : disponible ? (
            <button
              onClick={onDemande}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700
                         text-white font-semibold text-sm transition-colors">
              Envoyer une demande →
            </button>
          ) : (
            <div className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-400
                             font-semibold text-sm text-center cursor-not-allowed">
              Quota atteint
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Modal — Envoi de demande
───────────────────────────────────────────────────────── */
const DemandeModal: React.FC<{
  cardiologue: Cardiologue;
  onClose:     () => void;
  onSent:      () => void;
}> = ({ cardiologue, onClose, onSent }) => {
  const toast = useToast();
  const [motif,       setMotif]       = useState('');
  const [urgence,     setUrgence]     = useState<'routine'|'moderee'|'urgente'>('routine');
  const [antecedents, setAntecedents] = useState('');
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!motif.trim()) { setError('Le motif est obligatoire'); return; }
    setLoading(true);
    setError(null);
    try {
      await assignationApi.envoyerDemande({
        cardiologue_id: cardiologue.id,
        motif:       motif.trim(),
        urgence,
        antecedents: antecedents.trim() || undefined,
      });
      toast.success('Demande de suivi envoyée au cardiologue.');
      onSent();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Erreur lors de l\'envoi';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4"
         style={{ background: 'rgba(15,23,42,.65)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                             text-white font-bold text-lg flex-shrink-0
                             ${avatarColor(cardiologue.nom)}`}>
              {cardiologue.prenom[0]}{cardiologue.nom[0]}
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">Demande de suivi</h2>
              <p className="text-emerald-100 text-sm">
                Dr {cardiologue.prenom} {cardiologue.nom} · {cardiologue.specialite}
              </p>
            </div>
            <button onClick={onClose}
                    className="ml-auto text-emerald-200 hover:text-white transition-colors text-xl">
              ✕
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700
                             px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Motif de consultation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={motif}
              onChange={e => setMotif(e.target.value)}
              rows={3}
              placeholder="Décrivez brièvement votre situation (symptômes, raisons…)"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-emerald-400
                         resize-none placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Niveau d'urgence
            </label>
            <div className="flex gap-2">
              {(Object.entries(urgenceCfg) as [typeof urgence, typeof urgenceCfg.routine][])
                .map(([key, cfg]) => (
                <button
                  key={key}
                  onClick={() => setUrgence(key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5
                               rounded-xl border text-sm font-semibold transition-all
                               ${urgence === key
                                 ? `${cfg.bg} border-current`
                                 : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'}`}
                >
                  <span className={`w-2 h-2 rounded-full ${urgence === key ? cfg.dot : 'bg-gray-300'}`}/>
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Antécédents HTA <span className="text-gray-400 font-normal">(optionnel)</span>
            </label>
            <textarea
              value={antecedents}
              onChange={e => setAntecedents(e.target.value)}
              rows={2}
              placeholder="Ex : HTA depuis 5 ans, traitement en cours, allergies…"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-emerald-400
                         resize-none placeholder-gray-400"
            />
          </div>
        </div>

        <div className="border-t border-gray-100 px-5 py-4 flex gap-3">
          <button onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200
                             text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors">
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !motif.trim()}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700
                       text-white font-semibold text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Envoi…' : 'Envoyer la demande'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Carte cardiologue (résumé)
───────────────────────────────────────────────────────── */
const CardiologueCard: React.FC<{
  cardiologue: Cardiologue;
  onVoirProfil: (c: Cardiologue) => void;
}> = ({ cardiologue, onVoirProfil }) => {
  const disponible  = Number(cardiologue.disponible) === 1;
  const hasDemande  = Number(cardiologue.a_demande_active) === 1;
  const remplissage = cardiologue.quota_patients > 0
    ? Math.round((cardiologue.nb_patients / cardiologue.quota_patients) * 100)
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm
                    hover:shadow-md hover:-translate-y-0.5 transition-all
                    flex flex-col overflow-hidden">

      {/* Bandeau couleur */}
      <div className={`h-1.5 ${disponible
        ? 'bg-gradient-to-r from-teal-400 to-emerald-500'
        : 'bg-gray-200'}`}/>

      <div className="p-5 flex-1 flex flex-col gap-3">

        {/* Identité */}
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                           text-white font-bold text-base flex-shrink-0
                           ${avatarColor(cardiologue.nom)}`}>
            {cardiologue.prenom[0]}{cardiologue.nom[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-slate-800 leading-tight">
              Dr {cardiologue.prenom} {cardiologue.nom}
            </p>
            <p className="text-sm text-emerald-700 font-medium">{cardiologue.specialite}</p>
            {cardiologue.hopital && (
              <p className="text-xs text-gray-400 truncate mt-0.5">🏥 {cardiologue.hopital}</p>
            )}
            {cardiologue.ville && (
              <p className="text-xs text-gray-400">📍 {cardiologue.ville}</p>
            )}
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0
            ${disponible
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
            {disponible ? '● Dispo' : '○ Complet'}
          </span>
        </div>

        {/* Bio (courte) */}
        {cardiologue.biography && (
          <p className="text-xs text-gray-500 leading-snug line-clamp-2">
            {cardiologue.biography}
          </p>
        )}

        {/* Remplissage */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>{cardiologue.nb_patients} / {cardiologue.quota_patients} patients</span>
            <span className={remplissage >= 90 ? 'text-red-500 font-bold' : ''}>{remplissage}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all
              ${remplissage >= 90 ? 'bg-red-400' : remplissage >= 70 ? 'bg-orange-400' : 'bg-teal-400'}`}
              style={{ width: `${Math.min(remplissage, 100)}%` }} />
          </div>
        </div>

        {/* Note */}
        {Number(cardiologue.note_moyenne) > 0 && (
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(i => (
              <span key={i} className={`text-sm ${i <= Math.round(cardiologue.note_moyenne) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
            ))}
            <span className="text-xs text-gray-400 ml-1">{cardiologue.note_moyenne}</span>
          </div>
        )}

        {/* Action principale — Voir le profil */}
        <div className="mt-auto">
          {hasDemande ? (
            <div className="py-2.5 rounded-xl bg-amber-50 border border-amber-200
                             text-amber-700 font-semibold text-sm text-center">
              ⏳ Demande en attente
            </div>
          ) : (
            <button
              onClick={() => onVoirProfil(cardiologue)}
              className="w-full py-2.5 rounded-xl font-semibold text-sm transition-colors
                bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              Voir le profil →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Page principale
───────────────────────────────────────────────────────── */
const TrouverCardiologuePage: React.FC = () => {
  const navigate   = useNavigate();
  const { user }   = useAuthStore();
  const isPatient  = user?.role === 'patient';

  const [cardiologues, setCardiologues] = useState<Cardiologue[]>([]);
  /** Si défini : patient déjà suivi — pas de nouvelle assignation tant que le suivi n’est pas terminé */
  const [suiviActifAvec, setSuiviActifAvec] = useState<{
    id: number;
    nom: string;
    prenom: string;
    specialite?: string;
  } | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [recherche,    setRecherche]    = useState('');
  const [villeApi,     setVilleApi]     = useState('');
  const [filtreDisp,   setFiltreDisp]   = useState<'tous'|'disponible'>('tous');
  const [profilOuvert, setProfilOuvert] = useState<Cardiologue | null>(null);
  const [demandeOuvert,setDemandeOuvert]= useState<Cardiologue | null>(null);
  const [successMsg,   setSuccessMsg]   = useState<string | null>(null);

  const charger = useCallback(async () => {
    if (!isPatient) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const mcRes = await assignationApi.monCardiologue();
      const mc = mcRes.data.data as
        | { id: number; nom: string; prenom: string; specialite?: string }
        | null
        | undefined;
      if (mc) {
        setSuiviActifAvec({
          id: mc.id,
          nom: mc.nom,
          prenom: mc.prenom,
          specialite: mc.specialite,
        });
        setCardiologues([]);
        return;
      }
      setSuiviActifAvec(null);
      const res = await assignationApi.listerCardiologues({
        ville:      villeApi.trim() || undefined,
        disponible: filtreDisp === 'disponible',
      });
      setCardiologues(res.data.data ?? []);
    } catch (e: unknown) {
      setSuiviActifAvec(null);
      const status    = (e as { response?: { status?: number } })?.response?.status;
      const serverMsg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      if (status === 401 || status === 403) {
        setError('Accès réservé aux patients.');
      } else if (serverMsg) {
        setError(serverMsg);
      } else {
        setError('Impossible de charger les cardiologues. Vérifiez que le serveur est démarré.');
      }
    } finally {
      setLoading(false);
    }
  }, [isPatient, villeApi, filtreDisp]);

  useAutoRefresh(charger);

  const handleSent = () => {
    setDemandeOuvert(null);
    setProfilOuvert(null);
    setSuccessMsg(
      '✅ Demande enregistrée. Vous recevrez une confirmation (notification et e-mail) ; ' +
      'le cardiologue est notifié sur son tableau de bord et par push.'
    );
    charger();
    setTimeout(() => setSuccessMsg(null), 6000);
  };

  const filtres = cardiologues.filter(c => {
    const matchRecherche = !recherche ||
      `${c.nom} ${c.prenom} ${c.specialite} ${c.hopital} ${c.ville} ${c.structure_nom ?? ''} ${c.departement ?? ''}`
        .toLowerCase().includes(recherche.toLowerCase());
    const matchDisp = filtreDisp === 'tous' || Number(c.disponible) === 1;
    return matchRecherche && matchDisp;
  });

  return (
    <div className="space-y-5">

      {/* ── En-tête ──────────────────────────────────── */}
      <div className="relative bg-gradient-to-r from-emerald-600 to-teal-700
                      rounded-2xl p-5 overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/5 rounded-full"/>
        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-white text-xl font-black">🔍 Trouver un cardiologue</h1>
            <p className="text-emerald-100 text-sm mt-0.5">
              {loading
                ? '…'
                : suiviActifAvec
                  ? 'Un suivi est déjà en cours avec votre cardiologue'
                  : `${cardiologues.length} cardiologue(s) sur la plateforme`}
            </p>
          </div>
          <button
            onClick={() => navigate('/mes-demandes')}
            className="bg-white/20 hover:bg-white/30 text-white font-semibold text-sm
                       px-4 py-2 rounded-xl transition-colors flex items-center gap-2"
          >
            📋 Mes demandes
          </button>
        </div>
      </div>

      {/* ── Succès ───────────────────────────────────── */}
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

      {suiviActifAvec && !loading ? (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-8 sm:p-10 text-center space-y-4">
          <p className="text-5xl" aria-hidden>🫀</p>
          <h2 className="text-lg font-black text-slate-900">Vous avez déjà un cardiologue assigné</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Votre suivi est assuré par{' '}
            <strong>
              Dr {suiviActifAvec.prenom} {suiviActifAvec.nom}
            </strong>
            {suiviActifAvec.specialite ? ` (${suiviActifAvec.specialite})` : ''}. Pour contacter un autre
            cardiologue, vous devez d’abord mettre fin à ce suivi depuis l’onglet{' '}
            <strong>Suivi</strong>.
          </p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/mes-demandes')}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold
                         text-sm px-5 py-2.5 shadow-sm transition-colors"
            >
              Ouvrir Mon suivi
            </button>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="rounded-xl border border-emerald-200 text-emerald-800 font-semibold
                         text-sm px-5 py-2.5 hover:bg-emerald-50 transition-colors"
            >
              Messages
            </button>
          </div>
        </div>
      ) : null}

      {/* ── Filtres ───────────────────────────────────── */}
      {!suiviActifAvec ? (
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={villeApi}
          onChange={e => setVilleApi(e.target.value)}
          placeholder="📍 Filtrer par ville (serveur)"
          className="rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-emerald-400
                     bg-white placeholder-gray-400 w-52"
        />
        <input
          type="text"
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          placeholder="🔍  Nom, spécialité, hôpital…"
          className="rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-emerald-400
                     bg-gray-50 placeholder-gray-400 w-64"
        />
        <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl">
          {(['tous','disponible'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFiltreDisp(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all
                ${filtreDisp === f ? 'bg-white shadow-sm text-slate-800' : 'text-gray-500'}`}
            >
              {f === 'tous' ? 'Tous' : '● Disponibles'}
            </button>
          ))}
        </div>
        {(recherche || filtreDisp !== 'tous') && (
          <span className="text-sm text-gray-500">{filtres.length} résultat(s)</span>
        )}
      </div>
      ) : null}

      {/* ── Liste ────────────────────────────────────── */}
      {suiviActifAvec ? null : loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent
                           rounded-full animate-spin"/>
        </div>
      ) : filtres.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-14 text-center">
          <p className="text-5xl mb-3">👨‍⚕️</p>
          <p className="text-gray-500 font-semibold">Aucun cardiologue trouvé</p>
          <p className="text-gray-400 text-sm mt-1">Essayez de modifier vos filtres</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtres.map(c => (
            <CardiologueCard
              key={c.id}
              cardiologue={c}
              onVoirProfil={setProfilOuvert}
            />
          ))}
        </div>
      )}

      {/* ── Modal Profil ──────────────────────────────── */}
      {profilOuvert && !demandeOuvert && (
        <InfoModal
          cardiologue={profilOuvert}
          onClose={() => setProfilOuvert(null)}
          onDemande={() => setDemandeOuvert(profilOuvert)}
        />
      )}

      {/* ── Modal Demande ─────────────────────────────── */}
      {demandeOuvert && (
        <DemandeModal
          cardiologue={demandeOuvert}
          onClose={() => setDemandeOuvert(null)}
          onSent={handleSent}
        />
      )}
    </div>
  );
};

export default TrouverCardiologuePage;
