import { useInfiniteQuery } from '@tanstack/react-query';
import { getPopularTv } from '@/api/tmdb';

export function usePopularTv() {
  return useInfiniteQuery({
    queryKey: ['tv', 'popular'],
    queryFn: ({ pageParam }) => getPopularTv(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
  });
}
