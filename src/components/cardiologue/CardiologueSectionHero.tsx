import React from 'react';

export type CardiologueHeroVariant =
  | 'accueil'
  | 'patients'
  | 'demandes'
  | 'consultations'
  | 'mesures'
  | 'ordonnances'
  | 'messages';

const CONFIG: Record<
  CardiologueHeroVariant,
  {
    title: string;
    subtitle: string;
    gradient: string;
    ring: string;
    highlights: { icon: string; label: string }[];
  }
> = {
  accueil: {
    title: 'Votre cockpit clinique',
    subtitle:
      'Vue d’ensemble des priorités : patients, consultations du jour, alertes tensionnelles et messages.',
    gradient: 'from-slate-800 via-teal-900 to-slate-900',
    ring: 'ring-teal-500/20',
    highlights: [
      { icon: '📊', label: 'Indicateurs et tendances' },
      { icon: '🚨', label: 'Patients en alerte' },
      { icon: '📅', label: 'Agenda du jour' },
      { icon: '💬', label: 'Messages non lus' },
    ],
  },
  patients: {
    title: 'Mes patients',
    subtitle:
      'Liste des personnes suivies : tension récente, niveau de risque, alertes actives et accès au dossier détaillé.',
    gradient: 'from-teal-700 via-teal-800 to-slate-900',
    ring: 'ring-teal-400/25',
    highlights: [
      { icon: '📇', label: 'Dossiers & numéro patient' },
      { icon: '🩺', label: 'Dernière TA & statut' },
      { icon: '⚠️', label: 'Alertes en cours' },
      { icon: '→', label: 'Fiche patient complète' },
    ],
  },
  demandes: {
    title: 'Demandes de suivi',
    subtitle:
      'Les patients qui souhaitent vous être rattachés : motif, urgence, antécédents — acceptez ou refusez avec motif.',
    gradient: 'from-slate-800 via-teal-900 to-slate-950',
    ring: 'ring-teal-400/25',
    highlights: [
      { icon: '📥', label: 'File d’attente' },
      { icon: '🔴', label: 'Tri par urgence' },
      { icon: '📝', label: 'Motif & antécédents' },
      { icon: '✓', label: 'Accepter / refuser' },
    ],
  },
  consultations: {
    title: 'Consultations',
    subtitle:
      'Rendez-vous vidéo ou cabinet : confirmer, rejoindre la visio, compte rendu et historique.',
    gradient: 'from-cyan-800 via-teal-900 to-slate-900',
    ring: 'ring-cyan-400/25',
    highlights: [
      { icon: '📅', label: 'Statuts & filtres' },
      { icon: '🎥', label: 'Visioconférence' },
      { icon: '📄', label: 'Compte rendu fin de séance' },
      { icon: '🗑️', label: 'Nettoyage historique' },
    ],
  },
  mesures: {
    title: 'Mesures de tension (patients)',
    subtitle:
      'Toutes les mesures envoyées par vos patients : recherche par nom, statut clinique et historique par personne.',
    gradient: 'from-emerald-800 via-teal-900 to-slate-950',
    ring: 'ring-emerald-400/20',
    highlights: [
      { icon: '📈', label: 'Vue par patient' },
      { icon: '🔍', label: 'Recherche' },
      { icon: '🏷️', label: 'Classification TA' },
      { icon: '📋', label: 'Historique détaillé' },
    ],
  },
  ordonnances: {
    title: 'Ordonnances',
    subtitle:
      'Prescriptions émises pour vos patients : statut (active, expirée…), recherche et création d’une nouvelle ordonnance.',
    gradient: 'from-slate-800 via-teal-900 to-slate-950',
    ring: 'ring-teal-400/22',
    highlights: [
      { icon: '📋', label: 'Liste & filtres' },
      { icon: '➕', label: 'Nouvelle ordonnance' },
      { icon: '👤', label: 'Lien patient' },
      { icon: '📅', label: 'Dates d’émission' },
    ],
  },
  messages: {
    title: 'Messagerie sécurisée',
    subtitle:
      'Échanges avec vos patients assignés : conversations, pièces jointes texte, nouveaux messages et suppression de fils.',
    gradient: 'from-teal-800 via-slate-800 to-slate-950',
    ring: 'ring-teal-400/20',
    highlights: [
      { icon: '💬', label: 'Conversations' },
      { icon: '✏️', label: 'Nouveau message' },
      { icon: '🔔', label: 'Non lus' },
      { icon: '👥', label: 'Choix du patient' },
    ],
  },
};

function Illustration({ variant }: { variant: CardiologueHeroVariant }) {
  const common = 'w-full h-auto max-h-[140px] sm:max-h-[160px] drop-shadow-lg';
  switch (variant) {
    case 'accueil':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="8" y="16" width="84" height="56" rx="8" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.35)" />
          <rect x="108" y="16" width="84" height="40" rx="8" fill="rgba(45,212,191,.25)" stroke="rgba(255,255,255,.3)" />
          <path d="M20 88h160" stroke="rgba(255,255,255,.25)" strokeWidth="2" />
          <path d="M24 112c20-28 40-28 60 0s40 28 60 0" stroke="#5eead4" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="100" cy="52" r="10" fill="#f472b6" opacity=".9" />
          <path d="M24 100h48v24H24z" rx="4" fill="rgba(255,255,255,.1)" />
        </svg>
      );
    case 'patients':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <circle cx="70" cy="48" r="22" fill="rgba(45,212,191,.35)" stroke="rgba(255,255,255,.4)" />
          <circle cx="130" cy="48" r="22" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.35)" />
          <path d="M40 96c12-18 28-18 40 0M120 96c12-18 28-18 40 0" stroke="#99f6e4" strokeWidth="3" strokeLinecap="round" />
          <path d="M88 72h24l-4 20h-16z" fill="#14b8a6" opacity=".85" />
        </svg>
      );
    case 'demandes':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="36" y="24" width="128" height="92" rx="10" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.35)" />
          <path d="M52 44h88M52 64h64M52 84h72" stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="152" cy="36" r="16" fill="#f87171" />
          <path d="M152 30v12M146 36h12" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'consultations':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="28" y="28" width="100" height="88" rx="8" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.35)" />
          <rect x="44" y="44" width="20" height="16" rx="2" fill="#5eead4" opacity=".7" />
          <rect x="72" y="44" width="20" height="16" rx="2" fill="rgba(255,255,255,.2)" />
          <rect x="100" y="44" width="20" height="16" rx="2" fill="rgba(255,255,255,.2)" />
          <circle cx="152" cy="56" r="28" fill="rgba(45,212,191,.4)" stroke="rgba(255,255,255,.4)" />
          <path
            d="M140 48c0-4 4-8 12-8s12 4 12 12v8c0 4-4 8-8 8h-4l-4 12"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'mesures':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="24" y="40" width="152" height="64" rx="8" fill="rgba(0,0,0,.2)" stroke="rgba(255,255,255,.3)" />
          <path d="M36 88 L56 64 L76 80 L100 48 L124 72 L148 56 L168 68" stroke="#6ee7b7" strokeWidth="3" fill="none" strokeLinejoin="round" />
          <circle cx="100" cy="48" r="5" fill="#fca5a5" />
        </svg>
      );
    case 'ordonnances':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="48" y="20" width="104" height="100" rx="6" fill="rgba(255,255,255,.95)" opacity=".15" />
          <path d="M64 40h72M64 56h56M64 72h64M64 88h48" stroke="rgba(255,255,255,.45)" strokeWidth="2" />
          <rect x="120" y="96" width="40" height="28" rx="4" fill="#2dd4bf" opacity=".9" />
        </svg>
      );
    case 'messages':
      return (
        <svg className={common} viewBox="0 0 200 140" fill="none" aria-hidden>
          <rect x="20" y="36" width="120" height="56" rx="10" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.35)" />
          <rect x="60" y="68" width="120" height="56" rx="10" fill="rgba(45,212,191,.35)" stroke="rgba(255,255,255,.35)" />
          <circle cx="168" cy="44" r="8" fill="#fb7185" />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Bandeau visuel : résume le contenu de l’onglet (illustration SVG + points clés).
 * À utiliser uniquement pour le rôle cardiologue.
 */
const CardiologueSectionHero: React.FC<{
  variant: CardiologueHeroVariant;
  className?: string;
  compact?: boolean;
  /** Ligne optionnelle au-dessus du titre (ex. date + salutation sur l’accueil) */
  lead?: string;
}> = ({ variant, className = '', compact = false, lead }) => {
  const c = CONFIG[variant];
  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${c.gradient}
        shadow-lg ring-1 ${c.ring} ${compact ? 'mb-4' : 'mb-6'} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,.12),transparent_55%)] pointer-events-none" />
      <div
        className={`relative flex flex-col md:flex-row md:items-center gap-4 md:gap-8
          ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'}`}
      >
        <div className="flex-1 min-w-0 z-[1]">
          {lead && (
            <p className={`text-white/90 font-medium ${compact ? 'text-xs sm:text-sm' : 'text-sm'}`}>
              {lead}
            </p>
          )}
          <p
            className={`text-[11px] sm:text-xs uppercase tracking-[0.2em] text-white/70 font-semibold ${lead ? 'mt-2' : ''}`}
          >
            HyperTrack · Espace cardiologue
          </p>
          <h2 className={`font-extrabold text-white tracking-tight mt-1 ${compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'}`}>
            {c.title}
          </h2>
          <p className={`text-white/85 mt-2 leading-relaxed max-w-xl ${compact ? 'text-xs sm:text-sm' : 'text-sm'}`}>
            {c.subtitle}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {c.highlights.map((h) => (
              <li
                key={h.label}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 backdrop-blur-sm
                  border border-white/20 px-2.5 py-1.5 text-[11px] sm:text-xs font-medium text-white"
              >
                <span className="opacity-90" aria-hidden>
                  {h.icon}
                </span>
                {h.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full md:w-[min(100%,220px)] flex-shrink-0 flex justify-center md:justify-end opacity-95">
          <Illustration variant={variant} />
        </div>
      </div>
    </section>
  );
};

export default CardiologueSectionHero;
