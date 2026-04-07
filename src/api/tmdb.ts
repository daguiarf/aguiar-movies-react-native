import { api } from './client';
import type {
  Movie,
  TvShow,
  Person,
  SearchResult,
  TmdbPage,
  MovieResult,
  TvResult,
  Genre,
} from '@/types/tmdb';

function extractData<T>(body: unknown): T {
  if (body !== null && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if ('success' in b && 'data' in b) return b.data as T;
  }
  return body as T;
}

export async function getPopularMovies(page = 1) {
  const res = await api.get('/movies/popular/', { params: { page } });
  return extractData<TmdbPage<MovieResult>>(res.data);
}

export async function getPopularTv(page = 1) {
  const res = await api.get('/tv/popular/', { params: { page } });
  return extractData<TmdbPage<TvResult>>(res.data);
}

export async function searchContent(query: string, page = 1) {
  const res = await api.get('/movies/search/', { params: { query, page } });
  return extractData<TmdbPage<SearchResult>>(res.data);
}

export async function getMovieDetail(tmdbId: string | number) {
  const res = await api.get(`/movies/${tmdbId}/`);
  return extractData<Movie>(res.data);
}

export async function getTvDetail(tmdbId: string | number) {
  const res = await api.get(`/tv/${tmdbId}/`);
  return extractData<TvShow>(res.data);
}

export async function getPersonDetail(tmdbId: string | number) {
  const res = await api.get(`/person/${tmdbId}/`);
  return extractData<Person>(res.data);
}

export async function getGenres() {
  const res = await api.get('/genres/');
  return extractData<Genre[]>(res.data);
}
