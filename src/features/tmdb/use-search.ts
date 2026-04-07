import { useInfiniteQuery } from '@tanstack/react-query';
import { searchContent } from '@/api/tmdb';

export function useSearch(query: string) {
  return useInfiniteQuery({
    queryKey: ['search', query],
    queryFn: ({ pageParam }) => searchContent(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
    enabled: query.trim().length >= 2,
  });
}
