import { api } from './client';
import type { PaginatedResponse } from '@/types/api';
import type { Notification, NotificationCount } from '@/types/notifications';

function extractData<T>(body: unknown): T {
  if (body !== null && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if ('success' in b && 'data' in b) return b.data as T;
  }
  return body as T;
}

export async function getNotifications(params?: { limit?: number; last_id?: number }) {
  const res = await api.get('/notifications/', { params });
  return extractData<PaginatedResponse<Notification>>(res.data);
}

export async function getNotificationCount() {
  const res = await api.get('/notifications/count/');
  return extractData<NotificationCount>(res.data);
}

export async function getNotificationById(id: number) {
  const res = await api.get(`/notifications/${id}/`);
  return extractData<Notification>(res.data);
}

export async function markNotificationRead(id: number) {
  const res = await api.patch(`/notifications/${id}/read/`);
  return extractData<Notification>(res.data);
}

export async function markAllNotificationsRead() {
  const res = await api.patch('/notifications/read-all/');
  return extractData<{ updated: number }>(res.data);
}
