import axios from 'axios';
import { api } from '@/api/client';
import { refreshToken } from '@/api/auth';
import {
  clearSessionStorage,
  getRefreshToken,
  setAccessToken,
} from '@/lib/storage';
import { useAuthStore } from '@/store/auth';

type FailedRequest = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((request) => {
    if (error) {
      request.reject(error);
    } else if (token) {
      request.resolve(token);
    }
  });

  failedQueue = [];
}

export function setupAuthInterceptor() {
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (!originalRequest) {
        return Promise.reject(error);
      }

      const isUnauthorized = error.response?.status === 401;
      const isRefreshRoute = originalRequest.url?.includes('/auth/refresh/');
      const alreadyRetried = originalRequest._retry;

      if (!isUnauthorized || isRefreshRoute || alreadyRetried) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const storedRefreshToken = await getRefreshToken();

        if (!storedRefreshToken) {
          throw new Error('Refresh token não encontrado');
        }

        const data = await refreshToken(storedRefreshToken);

        await setAccessToken(data.access);

        const { user, setSession, clearSession } = useAuthStore.getState();

        if (user) {
          setSession({
            user,
            accessToken: data.access,
          });
        } else {
          clearSession();
        }

        processQueue(null, data.access);

        originalRequest.headers.Authorization = `Bearer ${data.access}`;

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        useAuthStore.getState().clearSession();
        await clearSessionStorage();

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
  );
}