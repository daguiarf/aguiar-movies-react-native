import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyReviews, createReview, updateReview, deleteReview } from '@/api/reviews';
import type { ContentData } from '@/types/content';

export function useMyReviews() {
  return useQuery({
    queryKey: ['reviews', 'mine'],
    queryFn: getMyReviews,
  });
}

export function useReviewForContent(tmdbId: number) {
  const { data: reviews, ...rest } = useMyReviews();
  const review = reviews?.find((r) => r?.content_data?.tmdb_id === tmdbId);
  return { review, ...rest };
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { content_data: ContentData; text: string; rating?: number | null }) =>
      createReview(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  });
}

export function useUpdateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text, rating }: { id: number; text: string; rating?: number | null }) =>
      updateReview(id, { text, rating }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteReview(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  });
}
