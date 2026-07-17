import axios from 'axios';
import type { LoginPayload, RegisterPayload, AuthResponse } from '../types/auth.types';
import { useAuthStore } from '../store/auth.store';
import { API_URL } from '../config/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

/** Pas de Content-Type par défaut : indispensable pour FormData (boundary multipart généré par le navigateur). */
const apiMultipart = axios.create({ baseURL: API_URL });

// Intercepteur : ajouter le token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiMultipart.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  login: (data: LoginPayload) =>
    api.post<{ success: boolean; data: AuthResponse }>('/auth/login', data),

  register: (data: RegisterPayload) =>
    api.post<{ success: boolean; data: AuthResponse }>('/auth/register', data),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, mot_de_passe: string) =>
    api.post('/auth/reset-password', { token, mot_de_passe }),

  getMe: () =>
    api.get('/auth/me'),
};

export default api;
export { apiMultipart };