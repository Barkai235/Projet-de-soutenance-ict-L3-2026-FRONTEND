import { useEffect, useState } from 'react';
import { notificationApi } from '../api/notification.api';
import { useAuthStore }    from '../store/auth.store';

/** Retourne le nombre de notifications non lues, rafraîchi toutes les 30s */
export const useNonLues = () => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetch = async () => {
      try {
        const res = await notificationApi.lister(1);
        setCount(res.data.data?.total_non_lues ?? 0);
      } catch { /* silencieux */ }
    };

    fetch();
    const id = setInterval(fetch, 30_000);
    return () => clearInterval(id);
  }, [isAuthenticated]);

  return count;
};
