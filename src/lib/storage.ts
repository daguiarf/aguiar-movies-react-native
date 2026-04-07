import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@/types/auth';

const ACCESS_TOKEN_KEY = '@cineaguiar:access_token';
const REFRESH_TOKEN_KEY = '@cineaguiar:refresh_token';
const USER_KEY = '@cineaguiar:user';

export async function setAccessToken(token: string) {
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export async function getAccessToken() {
  return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
}

export async function setRefreshToken(token: string) {
  await AsyncStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export async function getRefreshToken() {
  return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
}

export async function setStoredUser(user: User) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getStoredUser(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveSession(payload: {
  accessToken: string;
  refreshToken: string;
  user: User;
}) {
  await Promise.all([
    setAccessToken(payload.accessToken),
    setRefreshToken(payload.refreshToken),
    setStoredUser(payload.user),
  ]);
}

export async function clearSessionStorage() {
  await Promise.all([
    AsyncStorage.removeItem(ACCESS_TOKEN_KEY),
    AsyncStorage.removeItem(REFRESH_TOKEN_KEY),
    AsyncStorage.removeItem(USER_KEY),
  ]);
}