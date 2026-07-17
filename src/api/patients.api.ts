import api from './auth.api';

export const patientsApi = {
  // Cardiologue : liste ses patients (assignés)
  lister: () =>
    api.get('/patients'),

  // Cardiologue : dossier complet d'un patient
  getDossier: (patientId: number) =>
    api.get(`/patients/${patientId}/dossier`),

  /** Cardiologue : notes cliniques (organes, type HTA, complications, TA cible). */
  updateDossierClinique: (
    patientId: number,
    body: {
      organes_cibles_atteints?: string | null;
      type_hypertension?: string | null;
      complications_cliniques?: string | null;
      ta_cible_texte?: string | null;
    }
  ) => api.put(`/patients/${patientId}/dossier-clinique`, body),
};
