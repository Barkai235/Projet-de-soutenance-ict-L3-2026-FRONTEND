import api from './auth.api';

export const assignationApi = {
  listerCardiologues: (params?: { ville?: string; disponible?: boolean }) =>
    api.get('/assignation/cardiologues', {
      params: {
        ...(params?.ville ? { ville: params.ville } : {}),
        ...(params?.disponible ? { disponible: '1' } : {}),
      },
    }),

  detailCardiologue: (id: number) =>
    api.get(`/assignation/cardiologues/${id}`),

  monCardiologue: () =>
    api.get('/assignation/mon-cardiologue'),

  mesDemandes: () =>
    api.get('/assignation/mes-demandes'),

  envoyerDemande: (data: {
    cardiologue_id: number;
    motif:        string;
    urgence:      'routine' | 'moderee' | 'urgente';
    antecedents?: string;
  }) => api.post('/assignation/demandes', data),

  annulerDemande: (id: number) =>
    api.patch(`/assignation/demandes/${id}/annuler`),

  demandesEnAttente: () =>
    api.get('/assignation/demandes'),

  /** Cardiologue : patients actuels, quota, places restantes */
  maCapacitePatients: () =>
    api.get('/assignation/ma-capacite-patients'),

  accepterDemande: (id: number) =>
    api.patch(`/assignation/demandes/${id}/accepter`),

  refuserDemande: (id: number, data: {
    motif_refus:    string;
    message_refus?: string;
  }) => api.patch(`/assignation/demandes/${id}/refuser`, data),

  finSuivi: (patientId: number, data: { motif?: string }) =>
    api.patch(`/assignation/patients/${patientId}/fin-suivi`, data),
  finMonSuivi: () =>
    api.patch('/assignation/mon-suivi/fin'),
};
