import api from './auth.api';

interface MesurePayload {
  systolique:  number;
  diastolique: number;
  pouls?:      number;
  bras:        string;
  position:    string;
  contexte:    string;
  note?:       string;
  date_mesure: string;
  patient_id?: number;
}

export const mesureApi = {
  ajouter: (data: MesurePayload) =>
    api.post('/mesures', data),

  lister: (params?: {
    patient_id?: number;
    statut?:     string;
    date_debut?: string;
    date_fin?:   string;
    limit?:      number;
    offset?:     number;
  }) => api.get('/mesures', { params }),

  statistiques: (patient_id?: number) =>
    api.get('/mesures/statistiques', { params: { patient_id } }),

  detail: (id: number) =>
    api.get(`/mesures/${id}`),

  supprimer: (id: number) =>
    api.delete(`/mesures/${id}`),

  supprimerToutes: () =>
    api.delete('/mesures/tout'),

  mesuresCardiologue: () =>
    api.get('/mesures/cardiologue'),
};