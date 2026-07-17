import { useAuthStore } from '../store/auth.store';
import { API_URL } from '../config/api';

export const rapportApi = {
  exporterRapport: (patientId?: number) => {
    const token = useAuthStore.getState().accessToken;
    const url = patientId
      ? `${API_URL}/rapports/export/${patientId}`
      : `${API_URL}/rapports/export`;
    window.open(`${url}?token_inline=${encodeURIComponent(token ?? '')}`, '_blank');
  },

  previsualiser: (patientId?: number) => {
    const token = useAuthStore.getState().accessToken;
    const url = patientId
      ? `${API_URL}/rapports/preview/${patientId}`
      : `${API_URL}/rapports/preview`;
    window.open(`${url}?token_inline=${encodeURIComponent(token ?? '')}`, '_blank');
  },
};
