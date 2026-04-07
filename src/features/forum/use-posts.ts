import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPosts, likePost, deletePost } from '@/api/forum';

export function usePosts(params?: { tmdb_id?: number; media_type?: string }) {
  return useInfiniteQuery({
    queryKey: ['posts', params],
    queryFn: ({ pageParam }) =>
      getPosts({ ...params, limit: 20, last_id: pageParam }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => (last.has_more ? last.next_cursor ?? undefined : undefined),
  });
}

export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => likePost(postId),
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const snapshot = queryClient.getQueriesData({ queryKey: ['posts'] });

      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: unknown) => {
        if (!old || typeof old !== 'object') return old;
        const data = old as { pages: { results: { id: number; likes_count: number; user_has_liked: boolean }[] }[] };
        return {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            results: page.results.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    likes_count: p.user_has_liked ? p.likes_count - 1 : p.likes_count + 1,
                    user_has_liked: !p.user_has_liked,
                  }
                : p,
            ),
          })),
        };
      });

      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.snapshot) {
        ctx.snapshot.forEach(([key, val]) => queryClient.setQueryData(key, val));
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePost(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
}
