import api from './auth.api';

export const ordonnanceApi = {
  creer:          (data: object)  => api.post('/ordonnances', data),
  detail:         (id: number)    => api.get(`/ordonnances/${id}`),
  mesOrdonnances: (patient_id?: number) =>
    api.get('/ordonnances/mes-ordonnances', { params: { patient_id } }),
  ordonnancesCardiologue: () => api.get('/ordonnances/cardiologue'),
  annuler:        (id: number)    => api.patch(`/ordonnances/${id}/annuler`),
  supprimer:      (id: number)    => api.delete(`/ordonnances/${id}`),
  supprimerToutes: ()            => api.delete('/ordonnances/tout'),
};