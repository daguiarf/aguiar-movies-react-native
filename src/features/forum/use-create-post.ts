import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { createPost } from '@/api/forum';
import type { ContentData } from '@/types/content';

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      content_reference_data: ContentData;
      title: string;
      content: string;
    }) => createPost(payload),
    onSuccess: (post) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      router.replace(`/post/${post.id}`);
    },
  });
}
