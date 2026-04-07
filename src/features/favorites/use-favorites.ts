import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getFavorites, addFavorite, removeFavorite } from '@/api/favorites';
import type { ContentData } from '@/types/content';

export function useFavorites() {
  return useQuery({
    queryKey: ['favorites'],
    queryFn: getFavorites,
  });
}

export function useToggleFavorite(tmdbId: number) {
  const queryClient = useQueryClient();
  const { data: favorites } = useFavorites();

  const existing = favorites?.find((f) => f?.content?.tmdb_id === tmdbId);
  const isFavorite = !!existing;

  const addMutation = useMutation({
    mutationFn: (content: ContentData) => addFavorite(content),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => removeFavorite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const toggle = (content: ContentData) => {
    if (isFavorite && existing) {
      removeMutation.mutate(existing.id);
    } else {
      addMutation.mutate(content);
    }
  };

  return {
    isFavorite,
    toggle,
    isPending: addMutation.isPending || removeMutation.isPending,
  };
}
