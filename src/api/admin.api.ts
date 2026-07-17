import api from './auth.api';

export const adminApi = {
  getUtilisateurs:  (params?: object) => api.get('/admin/utilisateurs', { params }),
  getCardiologues:  ()                => api.get('/admin/cardiologues'),
  getAlertes:       (resolu?: boolean)=> api.get('/admin/alertes', { params: { resolu } }),
  getStats:         ()                => api.get('/admin/stats'),
  getCardiologuesEnAttente: ()        => api.get('/admin/cardiologues/en-attente'),
  toggleActif:      (userId: number)  => api.patch(`/admin/utilisateurs/${userId}/toggle-actif`),
  deleteUser:       (userId: number)  => api.delete(`/admin/utilisateurs/${userId}`),
  traiterValidationCardiologue: (
    cardiologueId: number,
    decision: 'accepte' | 'refuse',
    motif_refus?: string
  ) => api.patch(`/admin/cardiologues/${cardiologueId}/validation`, { decision, motif_refus }),
};
