import api from './auth.api';

export const notificationApi = {
  lister:          (limit = 30) =>
    api.get('/notifications', { params: { limit } }),
  marquerLue:      (id: number) =>
    api.patch(`/notifications/${id}/lire`),
  toutMarquerLues: () =>
    api.patch('/notifications/tout-lire'),
  supprimer:       (id: number) =>
    api.delete(`/notifications/${id}`),
  toutSupprimer:   () =>
    api.delete('/notifications/tout'),
  countNonLues:    () =>
    api.get('/notifications/non-lues'),
  badgesNavigation: () =>
    api.get('/notifications/badges-navigation'),
  /** Marque comme lues les notifs de la rubrique (aligné sur les badges d’onglets). */
  lireSection: (section: string) =>
    api.patch('/notifications/lire-section', { section }),
};