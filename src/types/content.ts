export type MediaType = 'movie' | 'tv' | 'person';

export type ContentData = {
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  poster_path: string;
};
