import api from './auth.api';

export const dashboardApi = {
  patient:  (patient_id?: number) =>
    api.get('/dashboard/patient', { params: { patient_id } }),
  cardiologue: () => api.get('/dashboard/cardiologue'),
  admin:    () => api.get('/dashboard/admin'),
};