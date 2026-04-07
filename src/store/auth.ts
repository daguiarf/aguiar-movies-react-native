import { create } from 'zustand';
import type { User } from '@/types/auth';
import { clearSessionStorage } from '@/lib/storage';

type AuthState = {
  user: User | null;
  accessToken: string | null;
  isHydrating: boolean;
  setSession: (payload: { user: User; accessToken: string }) => void;
  setHydrating: (value: boolean) => void;
  clearSession: () => void;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isHydrating: true,

  setSession: ({ user, accessToken }) =>
    set({
      user,
      accessToken,
    }),

  setHydrating: (value) =>
    set({
      isHydrating: value,
    }),

  clearSession: () =>
    set({
      user: null,
      accessToken: null,
    }),

  signOut: async () => {
    await clearSessionStorage();
    set({
      user: null,
      accessToken: null,
    });
  },
}));