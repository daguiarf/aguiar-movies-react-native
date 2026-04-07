import type { ContentData } from './content';

export type Favorite = {
  id: number;
  content: ContentData;
  created_at: string;
};
