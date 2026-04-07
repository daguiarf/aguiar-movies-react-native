import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getAccessToken } from '@/lib/storage';

const API_PORT = process.env.EXPO_PUBLIC_API_PORT ?? '8000';

function getBaseUrl() {
  if (Platform.OS === 'web') {
    return `http://localhost:${API_PORT}/api`;
  }

  // Expo injeta o IP da máquina de desenvolvimento no hostUri
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.manifest?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:${API_PORT}/api`;
  }

  // Fallback: emulador Android padrão
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}/api`;
  }

  return `http://localhost:${API_PORT}/api`;
}

export const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
