import { api } from './client';
import type { PaginatedResponse } from '@/types/api';
import type { Post, Comment } from '@/types/forum';
import type { ContentData } from '@/types/content';

function extractData<T>(body: unknown): T {
  if (body !== null && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if ('success' in b && 'data' in b) return b.data as T;
  }
  return body as T;
}

export async function getPosts(params?: {
  tmdb_id?: number;
  media_type?: string;
  limit?: number;
  last_id?: number;
}) {
  const res = await api.get('/forum/posts/', { params });
  return extractData<PaginatedResponse<Post>>(res.data);
}

export async function getPostById(id: number) {
  const res = await api.get(`/forum/posts/${id}/`);
  return extractData<Post>(res.data);
}

export async function createPost(payload: {
  content_reference_data: ContentData;
  title: string;
  content: string;
}) {
  const res = await api.post('/forum/posts/', payload);
  return extractData<Post>(res.data);
}

export async function updatePost(
  id: number,
  payload: { title?: string; content?: string },
) {
  const res = await api.patch(`/forum/posts/${id}/`, payload);
  return extractData<Post>(res.data);
}

export async function deletePost(id: number) {
  await api.delete(`/forum/posts/${id}/`);
}

export async function likePost(id: number) {
  const res = await api.post(`/forum/posts/${id}/like/`);
  return extractData<{ likes_count: number }>(res.data);
}

export async function getComments(postId: number, params?: { limit?: number; last_id?: number }) {
  const res = await api.get(`/forum/posts/${postId}/comments/`, { params });
  return extractData<PaginatedResponse<Comment>>(res.data);
}

export async function createComment(postId: number, content: string) {
  const res = await api.post(`/forum/posts/${postId}/comments/create/`, { content });
  return extractData<Comment>(res.data);
}

export async function updateComment(id: number, content: string) {
  const res = await api.patch(`/forum/comments/${id}/`, { content });
  return extractData<Comment>(res.data);
}

export async function deleteComment(id: number) {
  await api.delete(`/forum/comments/${id}/`);
}
