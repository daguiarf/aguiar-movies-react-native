import type { ContentData } from './content';

export type Review = {
  id: number;
  content_data: ContentData;
  text: string;
  rating: number | null;
  user_username: string;
  created_at: string;
  updated_at: string;
};
