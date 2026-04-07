export type Genre = {
  id: number;
  name: string;
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
};

export type CrewMember = {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
};

export type ProductionCompany = {
  id: number;
  name: string;
  logo_path: string | null;
};

export type Movie = {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
  genres: Genre[];
  status: string;
  tagline: string | null;
  budget: number;
  revenue: number;
  original_language: string;
  production_companies: ProductionCompany[];
  credits: {
    cast: CastMember[];
    crew: CrewMember[];
  };
};

export type TvShow = {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string | null;
  vote_average: number;
  vote_count: number;
  number_of_episodes: number;
  number_of_seasons: number;
  genres: Genre[];
  status: string;
  tagline: string | null;
  original_language: string;
  production_companies: ProductionCompany[];
  credits: {
    cast: CastMember[];
    crew: CrewMember[];
  };
};

export type MovieResult = {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  media_type?: 'movie';
};

export type TvResult = {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  overview: string;
  media_type?: 'tv';
};

export type PersonResult = {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  media_type?: 'person';
  known_for: (MovieResult | TvResult)[];
};

export type SearchResult = (MovieResult | TvResult | PersonResult) & {
  media_type: 'movie' | 'tv' | 'person';
};

export type TmdbPage<T> = {
  results: T[];
  page: number;
  total_pages: number;
  total_results: number;
};

export type PersonKnownFor = {
  id: number;
  media_type: 'movie' | 'tv';
  title?: string;
  name?: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
};

export type Person = {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  gender: number;
  known_for_department: string;
  place_of_birth: string | null;
  profile_path: string | null;
  popularity: number;
  known_for: PersonKnownFor[];
};
