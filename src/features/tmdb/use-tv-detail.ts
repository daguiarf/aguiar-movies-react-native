import { useQuery } from '@tanstack/react-query';
import { getTvDetail } from '@/api/tmdb';

export function useTvDetail(tmdbId: string | number) {
  return useQuery({
    queryKey: ['tv', tmdbId],
    queryFn: () => getTvDetail(tmdbId),
  });
}
