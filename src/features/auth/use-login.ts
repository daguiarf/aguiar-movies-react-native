import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { login } from '@/api/auth';
import { saveSession } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';
import type { LoginPayload } from '@/types/auth';

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const data = await login(payload);

      await saveSession({
        accessToken: data.access,
        refreshToken: data.refresh,
        user: data.user,
      });

      setSession({
        user: data.user,
        accessToken: data.access,
      });

      return data;
    },
    onSuccess: () => {
      router.replace('/(app)/(tabs)');
    },
  });
}