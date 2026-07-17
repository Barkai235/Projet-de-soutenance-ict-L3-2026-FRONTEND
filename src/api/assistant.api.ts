import api from './auth.api';

export const assistantApi = {
  sendMessage: (message: string) =>
    api.post<{ success: boolean; data?: { reply: string } }>('/assistant/message', { message }),
};
