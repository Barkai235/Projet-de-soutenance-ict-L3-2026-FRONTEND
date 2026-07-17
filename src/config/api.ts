/** Définir dans `.env` : `VITE_API_URL` (URL complète de l’API, avec `/api`). */
export const API_URL = String(
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
).replace(/\/$/, '');

/** Origine sans suffixe `/api` (avatars, chemins relatifs serveur). */
export const API_BASE_URL = API_URL.replace(/\/api$/, '');
