import { api } from './client';
import type { Review } from '@/types/reviews';
import type { ContentData } from '@/types/content';

function extractData<T>(body: unknown): T {
  if (body !== null && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    // { success, data }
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

export async function getMyReviews() {
  const res = await api.get('/reviews/');
  return extractList<Review>(res.data);
}

export async function createReview(payload: {
  content_data: ContentData;
  text: string;
  rating?: number | null;
}) {
  const res = await api.post('/reviews/', payload);
  return extractData<Review>(res.data);
}

export async function updateReview(
  id: number,
  payload: { text?: string; rating?: number | null },
) {
  const res = await api.patch(`/reviews/${id}/`, payload);
  return extractData<Review>(res.data);
}

export async function deleteReview(id: number) {
  await api.delete(`/reviews/${id}/`);
}
