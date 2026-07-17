import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Recharge les données :
 * - immédiatement au montage (une seule fois même en StrictMode)
 * - à chaque changement de route (navigation)
 * - toutes les `interval` ms
 * - quand l'onglet redevient visible (retour d'un autre onglet)
 */
export const useAutoRefresh = (fn: () => void, interval = 30_000) => {
  const { pathname } = useLocation();
  const fnRef = useRef(fn);

  // Garde toujours la référence à jour sans relancer l'effet
  useEffect(() => { fnRef.current = fn; });

  useEffect(() => {
    // Appel initial
    fnRef.current();

    // Polling périodique
    const id = setInterval(() => fnRef.current(), interval);

    // Rafraîchissement au retour sur l'onglet
    const onVisible = () => {
      if (document.visibilityState === 'visible') fnRef.current();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, interval]);
};
