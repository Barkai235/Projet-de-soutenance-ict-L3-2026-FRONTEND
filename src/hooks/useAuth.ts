import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { authApi } from '../api/auth.api';
import type { LoginPayload, RegisterPayload, AuthResponse } from '../types/auth.types';
import { getRedirectAfterLogin } from '../utils/role.utils';

export const useAuth = () => {
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState<string | null>(null);
  const [pending, setPending]               = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const { setAuth, logout, user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const login = async (data: LoginPayload): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(data);
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      navigate(getRedirectAfterLogin(user.role));
      return true;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message || 'Erreur de connexion';
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterPayload): Promise<'pending' | 'ok' | false> => {
    setLoading(true);
    setError(null);
    setPending(false);
    setPendingMessage(null);
    try {
      const res = await authApi.register(data);
      const responseData = res.data.data as AuthResponse & { pending?: boolean; message?: string };

      if (responseData?.pending) {
        setPending(true);
        setPendingMessage(responseData.message || 'Votre dossier est en cours de validation.');
        return 'pending';
      }

      const { user, accessToken, refreshToken } = responseData;
      setAuth(user, accessToken, refreshToken);
      navigate(getRedirectAfterLogin(user.role));
      return 'ok';
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message || "Erreur lors de l'inscription";
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return {
    login, register, logout: handleLogout,
    loading, error,
    pending, pendingMessage,
    user, isAuthenticated,
  };
};
