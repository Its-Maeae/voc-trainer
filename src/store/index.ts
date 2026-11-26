// src/store/index.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserStats, VocabSet, TrainingResult } from '@/types';
import { getLevelFromXP } from '@/lib/spaced-repetition';

interface AppStore {
  // UI State
  darkMode: boolean;
  toggleDarkMode: () => void;

  // User Stats (cached locally)
  userStats: UserStats | null;
  setUserStats: (stats: UserStats) => void;
  addXP: (xp: number) => void;

  // Level info derived from XP
  levelInfo: { level: number; progress: number; xpForNext: number } | null;

  // Active session tracking
  sessionStreak: number;
  incrementStreak: () => void;
  resetStreak: () => void;

  // Notification
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
  setNotification: (n: AppStore['notification']) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      darkMode: true,
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      userStats: null,
      setUserStats: (stats) => {
        const levelInfo = getLevelFromXP(stats.totalXP);
        set({ userStats: stats, levelInfo });
      },
      addXP: (xp) => {
        const stats = get().userStats;
        if (!stats) return;
        const newStats = { ...stats, totalXP: stats.totalXP + xp };
        const levelInfo = getLevelFromXP(newStats.totalXP);
        set({ userStats: newStats, levelInfo });
      },

      levelInfo: null,

      sessionStreak: 0,
      incrementStreak: () => set((s) => ({ sessionStreak: s.sessionStreak + 1 })),
      resetStreak: () => set({ sessionStreak: 0 }),

      notification: null,
      setNotification: (n) => {
        set({ notification: n });
        if (n) setTimeout(() => set({ notification: null }), 3000);
      },
    }),
    {
      name: 'lexicon-app-store',
      partialize: (state) => ({
        darkMode: state.darkMode,
        userStats: state.userStats,
        levelInfo: state.levelInfo,
      }),
    }
  )
);
