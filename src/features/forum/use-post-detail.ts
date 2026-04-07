import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPostById, updatePost, likePost } from '@/api/forum';

export function usePostDetail(id: number) {
  return useQuery({
    queryKey: ['post', id],
    queryFn: () => getPostById(id),
  });
}

export function useUpdatePost(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { title?: string; content?: string }) =>
      updatePost(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useLikePostDetail(postId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => likePost(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['post', postId] });
      const prev = queryClient.getQueryData(['post', postId]) as
        | { likes_count: number; user_has_liked: boolean }
        | undefined;

      queryClient.setQueryData(['post', postId], (old: unknown) => {
        if (!old || typeof old !== 'object') return old;
        const post = old as { likes_count: number; user_has_liked: boolean };
        return {
          ...post,
          likes_count: post.user_has_liked
            ? post.likes_count - 1
            : post.likes_count + 1,
          user_has_liked: !post.user_has_liked,
        };
      });

      return { prev };
    },
    onError: (_err, _v, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['post', postId], ctx.prev);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['post', postId] }),
  });
}
