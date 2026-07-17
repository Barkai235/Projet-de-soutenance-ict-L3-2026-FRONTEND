import api from './auth.api';

export const medicamentApi = {
  lister:  (search?: string) => api.get('/medicaments', { params: { search } }),
  detail:  (id: number)      => api.get(`/medicaments/${id}`),
  creer:   (data: object)    => api.post('/medicaments', data),
};