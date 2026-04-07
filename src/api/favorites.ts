import { api } from './client';
import type { Favorite } from '@/types/favorites';
import type { ContentData } from '@/types/content';

function extractData<T>(body: unknown): T {
  if (body !== null && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if ('success' in b && 'data' in b) return b.data as T;
  }
  return body as T;
}

function extractList<T>(body: unknown): T[] {
  const data = extractData<unknown>(body);
  if (Array.isArray(data)) return data as T[];
  if (data !== null && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    if (Array.isArray(d.results)) return d.results as T[];
  }
  return [];
}

export async function getFavorites() {
  const res = await api.get('/favorites/');
  return extractList<Favorite>(res.data);
}

export async function addFavorite(content_data: ContentData) {
  const res = await api.post('/favorites/', { content_data });
  return extractData<Favorite>(res.data);
}

export async function removeFavorite(id: number) {
  await api.delete(`/favorites/${id}/`);
}
