import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { notificationApi } from '../api/notification.api';
import { useBadgesRefreshStore } from '../store/badgesRefresh.store';

/** Préfixes de route → section API (même logique que badges-navigation côté serveur). */
const CARDIO_PREFIXES: [string, string][] = [
  ['/dashboard', 'accueil'],
  ['/patients', 'patients'],
  ['/demandes', 'demandes'],
  ['/consultations', 'rendez_vous'],
  ['/mesures', 'mesures'],
  ['/ordonnances', 'ordonnances'],
];

const PATIENT_PREFIXES: [string, string][] = [
  ['/dashboard', 'accueil'],
  ['/mesures', 'mesures'],
  ['/rendez-vous', 'rendez_vous'],
  ['/ordonnances', 'ordonnances'],
  ['/rappels', 'rappels'],
  ['/trouver-cardiologue', 'demandes'],
  ['/mes-demandes', 'demandes'],
];

/** Rubrique notifications patient : toutes les catégories hors messagerie */
const PATIENT_NOTIF_SECTIONS = [
  'mesures',
  'rappels',
  'ordonnances',
  'rendez_vous',
  'demandes',
  'accueil',
] as const;

function resolveSection(pathname: string, role: string): string | null {
  const pairs =
    role === 'cardiologue'
      ? CARDIO_PREFIXES
      : role === 'patient'
        ? PATIENT_PREFIXES
        : [];
  for (const [prefix, section] of pairs) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return section;
  }
  return null;
}

/**
 * À l’arrivée sur une rubrique, marque les notifications non lues de cette rubrique comme lues
 * pour que les badges de la barre ne restent pas « bloqués ».
 */
export function useMarkNavNotificationsOnRoute(role: string | undefined): void {
  const { pathname } = useLocation();
  const bump = useBadgesRefreshStore((s) => s.bump);

  useEffect(() => {
    if (role !== 'cardiologue' && role !== 'patient') return;

    const p = pathname.replace(/\/$/, '') || '/';

    /* Messagerie : pas de lireSection côté API, on force un recalcul du badge messages. */
    if (
      (role === 'patient' || role === 'cardiologue') &&
      (p === '/messages' || p.startsWith('/messages/'))
    ) {
      bump();
      return;
    }

    if (role === 'patient' && (p === '/notifications' || p.startsWith('/notifications/'))) {
      let cancelled = false;
      Promise.all(PATIENT_NOTIF_SECTIONS.map((s) => notificationApi.lireSection(s)))
        .then(() => {
          if (!cancelled) bump();
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    const section = resolveSection(pathname, role);
    if (!section) return;
    let cancelled = false;
    notificationApi
      .lireSection(section)
      .then(() => {
        if (!cancelled) bump();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname, role, bump]);
}
