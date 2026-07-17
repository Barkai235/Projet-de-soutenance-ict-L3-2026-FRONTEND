import api from './auth.api';

export const messageApi = {
  envoyer:          (destinataire_id: number, contenu: string) =>
    api.post('/messages', { destinataire_id, contenu }),
  getConversations: () =>
    api.get('/messages'),
  getConversation:  (userId: number) =>
    api.get(`/messages/${userId}`),
  countNonLus:        () =>
    api.get('/messages/non-lus'),
  rechercherParEmail: (email: string) =>
    api.get('/messages/rechercher', { params: { email } }),
  supprimerMessage:   (id: number) =>
    api.delete(`/messages/message/${id}`),
  supprimerFil:       (userId: number) =>
    api.delete(`/messages/conversation/${userId}`),
  supprimerTout:      () =>
    api.delete('/messages/tout'),
};