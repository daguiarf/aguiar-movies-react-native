import type { ContentData } from './content';

export type WatchlistItem = {
  id: number;
  content: ContentData;
  watched: boolean;
  watch_date: string | null;
  created_at: string;
};
