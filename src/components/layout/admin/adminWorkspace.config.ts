export interface AdminNavItem {
  to: string;
  label: string;
  title: string;
  icon: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    to: '/admin/dashboard',
    label: 'Tableau de bord',
    title: 'Vue d\'ensemble de la plateforme',
    icon: '🏠',
  },
  {
    to: '/admin/validations',
    label: 'Validations',
    title: 'Validation des comptes cardiologues',
    icon: '✅',
  },
  {
    to: '/admin/utilisateurs',
    label: 'Utilisateurs',
    title: 'Comptes & gestion des accès',
    icon: '👥',
  },
  {
    to: '/admin/alertes',
    label: 'Alertes',
    title: 'Alertes tension & supervision',
    icon: '🚨',
  },
  {
    to: '/admin/stats',
    label: 'Statistiques',
    title: 'Statistiques & indicateurs',
    icon: '📊',
  },
];

/** Entrées du sous-menu « Compte admin » (profil & navigation). */
export interface AdminAccountMenuEntry {
  to: string;
  label: string;
  icon: string;
  hint?: string;
}

export const ADMIN_ACCOUNT_PROFIL_ENTRIES: AdminAccountMenuEntry[] = [
  { to: '/admin/profil', label: 'Mon profil', icon: '👤', hint: 'Informations du compte' },
];
