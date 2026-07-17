import { create } from 'zustand';

/**
 * Incrémenter `tick` pour forcer un nouveau fetch des badges (ex. après lecture d’une notification).
 */
interface BadgesRefreshStore {
  tick: number;
  bump: () => void;
}

export const useBadgesRefreshStore = create<BadgesRefreshStore>((set) => ({
  tick: 0,
  bump: () => set((s) => ({ tick: s.tick + 1 })),
}));
