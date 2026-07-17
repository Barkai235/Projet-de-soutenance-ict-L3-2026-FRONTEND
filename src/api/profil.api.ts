import api, { apiMultipart } from './auth.api';

export const profilApi = {
  getProfil: () =>
    api.get('/profil'),

  updateProfil: (data: object) =>
    api.put('/profil', data),

  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append('photo', file);
    return apiMultipart.post('/profil/photo', form);
  },

  updateParametres: (data: object) =>
    api.put('/profil/parametres', data),

  changerMotDePasse: (ancien: string, nouveau: string) =>
    api.put('/profil/mot-de-passe', {
      ancien_mot_de_passe:  ancien,
      nouveau_mot_de_passe: nouveau,
    }),

  /** Patient : désactive le compte (plus de connexion possible). */
  desactiverCompte: () => api.post('/profil/desactiver-compte'),
};