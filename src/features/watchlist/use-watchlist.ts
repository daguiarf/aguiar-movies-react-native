import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getWatchlist,
  addToWatchlist,
  updateWatchlistItem,
  removeFromWatchlist,
} from '@/api/watchlist';
import type { ContentData } from '@/types/content';

export function useWatchlist(watched?: boolean) {
  return useQuery({
    queryKey: ['watchlist', watched],
    queryFn: () => getWatchlist(watched),
  });
}

export function useToggleWatchlist(tmdbId: number) {
  const queryClient = useQueryClient();
  const { data: watchlist } = useWatchlist();

  const existing = watchlist?.find((w) => w?.content?.tmdb_id === tmdbId);
  const isInWatchlist = !!existing;

  const addMutation = useMutation({
    mutationFn: (content: ContentData) =>
      addToWatchlist({ content, watched: false }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => removeFromWatchlist(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  const markWatchedMutation = useMutation({
    mutationFn: ({ id, watched }: { id: number; watched: boolean }) =>
      updateWatchlistItem(id, { watched }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  });

  const toggle = (content: ContentData) => {
    if (isInWatchlist && existing) {
      removeMutation.mutate(existing.id);
    } else {
      addMutation.mutate(content);
    }
  };

  const markWatched = (watched: boolean) => {
    if (existing) {
      markWatchedMutation.mutate({ id: existing.id, watched });
    }
  };

  return {
    isInWatchlist,
    isWatched: existing?.watched ?? false,
    toggle,
    markWatched,
    isPending:
      addMutation.isPending ||
      removeMutation.isPending ||
      markWatchedMutation.isPending,
  };
}
