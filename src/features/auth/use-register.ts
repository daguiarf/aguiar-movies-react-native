import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { register } from '@/api/auth';
import { saveSession } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';
import type { RegisterPayload } from '@/types/auth';

export function useRegister() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const data = await register(payload);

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
