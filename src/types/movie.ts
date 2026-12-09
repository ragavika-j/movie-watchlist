export type WatchStatus = 'Watchlist' | 'Watching' | 'Watched';

export interface Movie {
  id: string;
  title: string;
  year: number;
  genre: string;
  director: string;
  runtimeMinutes: number;
  rating: number;
  status: WatchStatus;
  notes: string;
}

export type NewMovieInput = Omit<Movie, 'id'>;
