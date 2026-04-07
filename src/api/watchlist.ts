import { api } from './client';
import type { WatchlistItem } from '@/types/watchlist';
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

export async function getWatchlist(watched?: boolean) {
  const res = await api.get('/watchlist/', {
    params: watched !== undefined ? { watched } : undefined,
  });
  return extractList<WatchlistItem>(res.data);
}

export async function addToWatchlist(payload: {
  content_data: ContentData;
  watched?: boolean;
  watch_date?: string;
}) {
  const res = await api.post('/watchlist/', payload);
  return extractData<WatchlistItem>(res.data);
}

export async function updateWatchlistItem(
  id: number,
  payload: { watched?: boolean; watch_date?: string },
) {
  const res = await api.patch(`/watchlist/${id}/`, payload);
  return extractData<WatchlistItem>(res.data);
}

export async function removeFromWatchlist(id: number) {
  await api.delete(`/watchlist/${id}/`);
}
