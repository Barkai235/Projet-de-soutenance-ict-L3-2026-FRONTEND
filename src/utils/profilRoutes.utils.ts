/**
 * Préfixe des routes profil selon l’espace : patient/app `/profil`, `/admin/profil`, `/cardiologue/profil`.
 */
export function getProfilBasePath(pathname: string): string {
  const p = pathname.replace(/\/$/, '') || '/';
  if (p === '/admin' || p.startsWith('/admin/')) return '/admin/profil';
  if (p === '/cardiologue' || p.startsWith('/cardiologue/')) return '/cardiologue/profil';
  return '/profil';
}
