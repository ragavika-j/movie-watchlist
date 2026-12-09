import type { Movie, NewMovieInput } from '../types/movie';

const MOVIES_JSON_PATH = `${import.meta.env.BASE_URL}data/movies.json`;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function fetchInitialMovies(): Promise<Movie[]> {
  await delay(350);

  const response = await fetch(MOVIES_JSON_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load movies (${response.status} ${response.statusText})`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Invalid movies data format: expected an array');
  }

  return data as Movie[];
}

export async function createMovieRecord(input: NewMovieInput): Promise<Movie> {
  await delay(250);

  const created: Movie = {
    ...input,
    id: `mov-${Date.now()}`,
  };

  return created;
}

export async function updateMovieRecord(movie: Movie): Promise<Movie> {
  await delay(250);
  return { ...movie };
}

export async function deleteMovieRecord(id: string): Promise<string> {
  await delay(250);
  return id;
}