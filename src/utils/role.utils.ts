export type Role =
  | 'patient'
  | 'cardiologue'
  | 'administrateur';

/** Route de redirection après connexion selon le rôle */
export const getRedirectAfterLogin = (role: string): string => {
  switch (role) {
    case 'administrateur': return '/admin';
    case 'cardiologue':
    case 'patient':
    default:               return '/dashboard';
  }
};

/** Vérifie si un rôle peut accéder à une ressource */
export const canAccess = (role: string, resource: 'mesures_write' | 'mesures_read' | 'admin'): boolean => {
  switch (resource) {
    case 'mesures_write':
      return ['patient', 'cardiologue'].includes(role);
    case 'mesures_read':
      return ['patient', 'cardiologue'].includes(role);
    case 'admin':
      return role === 'administrateur';
    default:
      return false;
  }
};

/** Label lisible du rôle */
export const getRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    patient:       'Patient',
    cardiologue:   'Cardiologue',
    administrateur:'Administrateur',
  };
  return labels[role] ?? role;
};

/** Couleur du badge de rôle */
export const getRoleColor = (role: string): string => {
  const colors: Record<string, string> = {
    patient:       'bg-blue-100 text-blue-700',
    cardiologue:   'bg-purple-100 text-purple-700',
    administrateur:'bg-red-100 text-red-700',
  };
  return colors[role] ?? 'bg-gray-100 text-gray-700';
};
