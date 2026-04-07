import { useQuery } from '@tanstack/react-query';
import { getPersonDetail } from '@/api/tmdb';

export function usePersonDetail(tmdbId: string | number) {
  return useQuery({
    queryKey: ['person', tmdbId],
    queryFn: () => getPersonDetail(tmdbId),
  });
}
