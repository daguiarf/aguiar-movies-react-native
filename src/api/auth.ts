import { api } from '@/api/client';
import type {
  LoginPayload,
  LoginResponse,
  RefreshResponse,
  RegisterPayload,
} from '@/types/auth';

function unwrap<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === 'object' &&
    'success' in body &&
    'data' in body
  ) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export async function login(payload: LoginPayload) {
  const response = await api.post('/auth/login/', payload);
  return unwrap<LoginResponse>(response.data);
}

export async function register(payload: RegisterPayload) {
  const response = await api.post('/auth/register/', payload);
  return unwrap<LoginResponse>(response.data);
}

export async function refreshToken(refresh: string) {
  const response = await api.post('/auth/refresh/', { refresh });
  return unwrap<RefreshResponse>(response.data);
}
