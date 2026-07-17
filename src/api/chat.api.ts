import api from './auth.api';

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export const chatApi = {
  /** POST /api/patient/chat — réservé aux patients (vérifié côté serveur). */
  sendMessage: (message: string, history: ChatHistoryItem[]) =>
    api.post<{ success: boolean; data?: { reply: string } }>('/patient/chat', {
      message,
      history,
    }),
};
