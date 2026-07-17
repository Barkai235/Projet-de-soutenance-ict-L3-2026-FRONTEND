/**
 * Indique si la route courante correspond à un onglet du menu patient,
 * y compris les sous-pages (ex. /mesures/ajouter → onglet Tension).
 * L’onglet « Plus » regroupe les mêmes destinations que l’app mobile (hub Plus).
 */
export function isPatientNavTabActive(pathname: string, tabPath: string): boolean {
  const p = pathname.replace(/\/$/, '') || '/';

  if (tabPath === '/dashboard') {
    return p === '/dashboard';
  }

  if (tabPath === '/plus') {
    /** Appel vidéo : écran plein, pas le hub Plus. */
    if (/\/rendez-vous\/[^/]+\/appel$/.test(p)) return false;
    return (
      p === '/plus' ||
      p === '/mes-demandes' ||
      p === '/trouver-cardiologue' ||
      p.startsWith('/trouver-cardiologue/') ||
      p === '/rendez-vous' ||
      p.startsWith('/rendez-vous/') ||
      p === '/notifications' ||
      p.startsWith('/notifications/') ||
      p === '/rapports' ||
      p.startsWith('/rapports/') ||
      p === '/profil' ||
      p.startsWith('/profil/') ||
      p === '/carte' ||
      p.startsWith('/carte/') ||
      p === '/assistant' ||
      p.startsWith('/assistant/')
    );
  }

  return p === tabPath || p.startsWith(`${tabPath}/`);
}
