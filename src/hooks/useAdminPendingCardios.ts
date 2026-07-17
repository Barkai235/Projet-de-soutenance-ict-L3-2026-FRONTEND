import { useEffect, useState } from 'react';
import { adminApi } from '../api/admin.api';

/** Nombre de cardiologues en attente de validation (badge Utilisateurs). */
export function useAdminPendingCardios(intervalMs = 30_000): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      adminApi
        .getCardiologuesEnAttente()
        .then((r) => {
          if (!cancelled) setCount((r.data.data ?? []).length);
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [intervalMs]);

  return count;
}
