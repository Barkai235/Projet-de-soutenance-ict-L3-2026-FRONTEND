import api from './auth.api';

export const rappelApi = {
  creer:            (data: object)  => api.post('/rappels', data),
  lister:           ()              => api.get('/rappels'),
  journal:          (jours = 7)     => api.get('/rappels/journal', { params: { jours } }),
  toggleActif:      (id: number)    => api.patch(`/rappels/${id}/toggle`),
  enregistrerPrise: (id: number, statut: string) =>
    api.post(`/rappels/${id}/prise`, { statut }),
  supprimer:        (id: number)    => api.delete(`/rappels/${id}`),
  supprimerTous:    ()              => api.delete('/rappels/tout'),
};