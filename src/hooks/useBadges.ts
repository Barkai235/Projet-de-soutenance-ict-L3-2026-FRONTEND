import { useEffect, useState } from 'react';
import { notificationApi } from '../api/notification.api';
import { messageApi }      from '../api/message.api';
import { rendezVousApi }   from '../api/rendezVous.api';
import { assignationApi }  from '../api/assignation.api';
import { useAuthStore }    from '../store/auth.store';
import { useBadgesRefreshStore } from '../store/badgesRefresh.store';

export interface NavNotifBadges {
  mesures: number;
  rappels: number;
  ordonnances: number;
  rendez_vous: number;
  demandes: number;
  patients: number;
  accueil: number;
}

export interface Badges {
  /** Messages non lus (API messagerie) */
  messages: number;
  /** RDV en attente de traitement + notifs liées aux RDV */
  rdv: number;
  /** Demandes d’assignation (patient / cardiologue) + notifs liées */
  demandes: number;
  /** Notifs tension / alertes cliniques */
  mesures: number;
  rappels: number;
  ordonnances: number;
  /** Même logique que rdv pour l’espace cardiologue */
  consultations: number;
  patients: number;
  accueil: number;
}

const emptyNav: NavNotifBadges = {
  mesures: 0, rappels: 0, ordonnances: 0, rendez_vous: 0,
  demandes: 0, patients: 0, accueil: 0,
};

/** Compteurs pour badges sur les onglets (pas d’onglet Notifications dédié). */
export const useBadges = (): Badges => {
  const { isAuthenticated, user } = useAuthStore();
  const badgesTick = useBadgesRefreshStore((s) => s.tick);
  const [badges, setBadges] = useState<Badges>({
    messages: 0, rdv: 0, demandes: 0, mesures: 0, rappels: 0,
    ordonnances: 0, consultations: 0, patients: 0, accueil: 0,
  });

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetch = async () => {
      try {
        const isCardiologue = user?.role === 'cardiologue';
        const isPatient     = user?.role === 'patient';

        const messagerieOk = isCardiologue || isPatient;
        const [resNav, resMsg, resRdv, resDemandes] = await Promise.allSettled([
          notificationApi.badgesNavigation(),
          messagerieOk ? messageApi.countNonLus() : Promise.resolve({ data: { data: { total: 0 } } }),
          isCardiologue ? rendezVousApi.listerCardiologue() : rendezVousApi.listerPatient(),
          isCardiologue ? assignationApi.demandesEnAttente() :
          isPatient     ? assignationApi.mesDemandes()       : Promise.resolve(null),
        ]);

        const nav: NavNotifBadges = resNav.status === 'fulfilled'
          ? { ...emptyNav, ...(resNav.value.data.data as NavNotifBadges) }
          : emptyNav;

        const messages = resMsg.status === 'fulfilled'
          ? (resMsg.value.data.data?.total ?? 0) : 0;

        const rdvList = resRdv.status === 'fulfilled'
          ? (resRdv.value.data.data ?? []) : [];
        const rdvPending = rdvList.filter((r: { statut: string }) => r.statut === 'en_attente').length;

        let demandesApi = 0;
        if (resDemandes.status === 'fulfilled' && resDemandes.value) {
          const raw = resDemandes.value.data.data;
          const list: { statut: string }[] = Array.isArray(raw)
            ? raw
            : (raw && typeof raw === 'object' && 'demandes' in raw
                ? ((raw as { demandes: { statut: string }[] }).demandes ?? [])
                : []);
          demandesApi = isCardiologue
            ? list.length
            : list.filter(d => d.statut === 'en_attente').length;
        }

        /* Évite le double comptage : même événement peut alimenter l’API et une notification. */
        const rdv = Math.max(rdvPending, nav.rendez_vous);
        const demandes = Math.max(demandesApi, nav.demandes);

        setBadges({
          messages,
          rdv,
          demandes,
          mesures:       nav.mesures,
          rappels:       nav.rappels,
          ordonnances:   nav.ordonnances,
          consultations: rdv,
          patients:      nav.patients,
          accueil:       nav.accueil,
        });
      } catch { /* silencieux */ }
    };

    fetch();
    const id = setInterval(fetch, 30_000);
    return () => clearInterval(id);
  }, [isAuthenticated, user?.role, badgesTick]);

  return badges;
};
