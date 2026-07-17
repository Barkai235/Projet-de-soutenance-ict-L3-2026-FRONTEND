import React from 'react';

export type SuiviWorkflowVariant =
  | 'patient-suivi'
  | 'cardio-demandes'
  | 'patient-messages-bloque'
  | 'patient-rdv-actif'
  | 'cardio-rdv'
  | 'patient-ordonnances'
  | 'cardio-ordonnances';

const CONFIG: Record<
  SuiviWorkflowVariant,
  { title: string; accent: 'emerald' | 'teal'; steps: readonly { n: string; t: string; d: string }[] }
> = {
  'patient-suivi': {
    title: 'Comment fonctionne le suivi',
    accent: 'emerald',
    steps: [
      {
        n: '1',
        t: 'Demande d’assignation',
        d: 'Envoyez d’abord une demande de suivi au cardiologue de votre choix (carte ou Trouver un cardiologue).',
      },
      {
        n: '2',
        t: 'Validation',
        d: 'Le cardiologue doit accepter votre demande. En attendant, aucun message ni rendez-vous n’est possible entre vous.',
      },
      {
        n: '3',
        t: 'Suivi exclusif',
        d: 'Après acceptation, vos messages, demandes de RDV et ordonnances ne concernent que ce cardiologue.',
      },
    ],
  },
  'cardio-demandes': {
    title: 'Rôle des demandes d’assignation',
    accent: 'teal',
    steps: [
      {
        n: '1',
        t: 'Réception',
        d: 'Les patients vous envoient une demande ici avant toute relation de suivi.',
      },
      {
        n: '2',
        t: 'Décision',
        d: 'Acceptez ou refusez. Tant que la demande n’est pas acceptée, ils ne peuvent ni vous écrire ni prendre de RDV.',
      },
      {
        n: '3',
        t: 'Après acceptation',
        d: 'Le patient est rattaché à votre dossier : messagerie, RDV et ordonnances uniquement avec vous.',
      },
    ],
  },
  'patient-messages-bloque': {
    title: 'Messagerie et suivi',
    accent: 'emerald',
    steps: [
      {
        n: '1',
        t: 'Assignation requise',
        d: 'La messagerie s’ouvre seulement lorsqu’un cardiologue vous a accepté en suivi.',
      },
      {
        n: '2',
        t: 'Pendant l’attente',
        d: 'Vous ne pouvez pas échanger par message avec un cardiologue tant que la demande n’est pas validée.',
      },
      {
        n: '3',
        t: 'Ensuite',
        d: 'Vous ne pourrez écrire qu’à votre cardiologue assigné, pas à un autre praticien.',
      },
    ],
  },
  'patient-rdv-actif': {
    title: 'Demande de rendez-vous',
    accent: 'emerald',
    steps: [
      {
        n: '1',
        t: 'Vous demandez',
        d: 'Vous choisissez date, type (vidéo ou cabinet) et motif ; la demande part vers votre cardiologue assigné.',
      },
      {
        n: '2',
        t: 'Le cardiologue décide',
        d: 'Il confirme ou refuse depuis son onglet RDV. Vous recevez une notification.',
      },
      {
        n: '3',
        t: 'Consultation',
        d: 'Si c’est confirmé : visio → Rejoindre ; cabinet → présentiel.',
      },
    ],
  },
  'cardio-rdv': {
    title: 'Traitement des demandes de RDV',
    accent: 'teal',
    steps: [
      {
        n: '1',
        t: 'Réception',
        d: 'Seuls vos patients assignés peuvent vous envoyer une demande ; elle apparaît en « en attente ».',
      },
      {
        n: '2',
        t: 'Confirmer ou refuser',
        d: 'Vos actions notifient le patient (acceptation ou refus).',
      },
      {
        n: '3',
        t: 'Consultation',
        d: 'Vidéo : Rejoindre la visio. Cabinet : présentiel. Puis terminez avec compte rendu si besoin.',
      },
    ],
  },
  'patient-ordonnances': {
    title: 'Réception des ordonnances',
    accent: 'emerald',
    steps: [
      {
        n: '1',
        t: 'Prescription',
        d: 'Votre cardiologue assigné rédige l’ordonnance depuis son espace (patients qui vous suivent).',
      },
      {
        n: '2',
        t: 'Notification',
        d: 'Une alerte peut vous être envoyée lorsqu’une nouvelle ordonnance est disponible.',
      },
      {
        n: '3',
        t: 'Consultation',
        d: 'Retrouvez toutes vos ordonnances ici ; ouvrez le détail pour voir médicaments, doses et consignes.',
      },
    ],
  },
  'cardio-ordonnances': {
    title: 'Envoyer une ordonnance au patient',
    accent: 'teal',
    steps: [
      {
        n: '1',
        t: 'Patient assigné',
        d: 'Seuls les patients rattachés à votre suivi peuvent recevoir une ordonnance de votre part.',
      },
      {
        n: '2',
        t: 'Création',
        d: 'Ajoutez les lignes (médicament, dose, fréquence…), dates et instructions, puis validez.',
      },
      {
        n: '3',
        t: 'Côté patient',
        d: 'L’ordonnance apparaît dans son onglet Ordonnances ; une notification lui est envoyée automatiquement.',
      },
    ],
  },
};

const ring: Record<'emerald' | 'teal', string> = {
  emerald: 'border-emerald-200/90 bg-emerald-50/50',
  teal:    'border-teal-200/90 bg-teal-50/50',
};

const stepNum: Record<'emerald' | 'teal', string> = {
  emerald: 'bg-emerald-600 text-white',
  teal:    'bg-teal-600 text-white',
};

export const SuiviWorkflowBanner: React.FC<{
  variant: SuiviWorkflowVariant;
  className?: string;
}> = ({ variant, className = '' }) => {
  const cfg = CONFIG[variant];
  return (
    <section
      className={`rounded-2xl border shadow-sm p-4 sm:p-5 ${ring[cfg.accent]} ${className}`}
      aria-label={cfg.title}
    >
      <h2 className={`text-sm font-bold mb-3 ${cfg.accent === 'emerald' ? 'text-emerald-950' : 'text-teal-950'}`}>
        {cfg.title}
      </h2>
      <ol className="grid gap-3 sm:grid-cols-3">
        {cfg.steps.map(s => (
          <li
            key={s.n}
            className="flex gap-3 rounded-xl bg-white/80 border border-white/60 p-3 shadow-sm"
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${stepNum[cfg.accent]}`}
            >
              {s.n}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800">{s.t}</p>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-1 leading-snug">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
