/** Pages « racine » : pas de bouton Retour global (déjà en tête de parcours). */
export function shouldShowLayoutBack(pathname: string): boolean {
  const p = pathname.replace(/\/$/, '') || '/';
  if (p === '/dashboard') return false;
  if (p === '/admin/utilisateurs') return false;
  return true;
}
