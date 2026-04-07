import { useEffect } from 'react';
import { getAccessToken, getStoredUser } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';

export function useAuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const setHydrating = useAuthStore((state) => state.setHydrating);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [token, user] = await Promise.all([
          getAccessToken(),
          getStoredUser(),
        ]);

        if (token && user) {
          setSession({
            user,
            accessToken: token,
          });
        } else {
          clearSession();
        }
      } catch {
        clearSession();
      } finally {
        setHydrating(false);
      }
    }

    bootstrap();
  }, [setSession, setHydrating, clearSession]);
}