import { useQuery } from '@tanstack/react-query';
import { getMovieDetail } from '@/api/tmdb';

export function useMovieDetail(tmdbId: string | number) {
  return useQuery({
    queryKey: ['movie', tmdbId],
    queryFn: () => getMovieDetail(tmdbId),
  });
}
