import api from './auth.api';

export const rendezVousApi = {
  // Patient : liste les cardiologues disponibles
  listerCardiologues: () =>
    api.get('/rendez-vous/cardiologues'),

  // Patient : liste ses RDV
  listerPatient: () =>
    api.get('/rendez-vous'),

  // Cardiologue : liste ses RDV
  listerCardiologue: () =>
    api.get('/rendez-vous/cardiologue'),

  // Patient : créer une demande de RDV
  creer: (data: {
    cardiologue_id: number;
    date_rdv:       string;
    type:           'video' | 'cabinet';
    motif:          string;
  }) => api.post('/rendez-vous', data),

  // Cardiologue : confirmer
  confirmer: (id: number) =>
    api.patch(`/rendez-vous/${id}/confirmer`),

  // Cardiologue : refuser
  refuser: (id: number) =>
    api.patch(`/rendez-vous/${id}/refuser`),

  // Patient ou cardiologue : annuler
  annuler: (id: number) =>
    api.patch(`/rendez-vous/${id}/annuler`),

  // Patient ou cardiologue : rejoindre l'appel
  rejoindre: (id: number) =>
    api.get(`/rendez-vous/${id}/rejoindre`),

  // Cardiologue : terminer avec compte rendu
  terminer: (id: number, compte_rendu?: string) =>
    api.patch(`/rendez-vous/${id}/terminer`, { compte_rendu }),

  supprimer:     (id: number) => api.delete(`/rendez-vous/${id}`),
  supprimerTous: ()           => api.delete('/rendez-vous/tout'),
};
