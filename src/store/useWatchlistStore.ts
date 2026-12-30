import { create } from 'zustand';
import type { Movie, NewMovieInput } from '../types/movie';
import {
  createMovieRecord,
  deleteMovieRecord,
  fetchInitialMovies,
  updateMovieRecord,
} from '../services/movieService';

export type CrudOperation = 'create' | 'update' | 'delete' | null;

interface AuthSession {
  userName: string;
  token: string;
}

interface WatchlistState {
  movies: Movie[];
  isLoading: boolean;
  loadError: string | null;
  hasLoadedOnce: boolean;

  activeOperation: CrudOperation;
  operationError: string | null;

  authSession: AuthSession | null;
  authError: string | null;

  loadMovies: (forceReload?: boolean) => Promise<void>;
  addMovie: (input: NewMovieInput) => Promise<boolean>;
  editMovie: (movie: Movie) => Promise<boolean>;
  removeMovie: (id: string) => Promise<boolean>;
  clearOperationError: () => void;

  login: (username: string, password: string) => boolean;
  logout: () => void;
  clearAuthError: () => void;
}

const TOKEN_STORAGE_KEY = 'watchlist_mock_token';
const USERNAME_STORAGE_KEY = 'watchlist_mock_username';

function readStoredSession(): AuthSession | null {
  try {
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }
    const storedName = window.sessionStorage.getItem(USERNAME_STORAGE_KEY)?.trim();
    return {
      userName: storedName || 'Movie Fan',
      token,
    };
  } catch {
    return null;
  }
}

function writeStoredSession(session: AuthSession | null): void {
  try {
    if (session) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, session.token);
      window.sessionStorage.setItem(USERNAME_STORAGE_KEY, session.userName);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      window.sessionStorage.removeItem(USERNAME_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts
  }
}

const initialSession = readStoredSession();

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  movies: [],
  isLoading: false,
  loadError: null,
  hasLoadedOnce: false,

  activeOperation: null,
  operationError: null,

  authSession: initialSession,
  authError: null,

  loadMovies: async (forceReload = false) => {
    const { isLoading, hasLoadedOnce } = get();
    if (isLoading || (hasLoadedOnce && !forceReload)) {
      return;
    }

    set({ isLoading: true, loadError: null });

    try {
      const data = await fetchInitialMovies();
      set({
        movies: data,
        isLoading: false,
        loadError: null,
        hasLoadedOnce: true,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load movie list.';
      set({
        isLoading: false,
        loadError: message,
        hasLoadedOnce: true,
      });
    }
  },

  addMovie: async (input: NewMovieInput) => {
    set({ activeOperation: 'create', operationError: null });
    try {
      const created = await createMovieRecord(input);
      set((state) => ({
        movies: [created, ...state.movies],
        activeOperation: null,
      }));
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to add movie.';
      set({
        activeOperation: null,
        operationError: message,
      });
      return false;
    }
  },

  editMovie: async (updatedMovie: Movie) => {
    set({ activeOperation: 'update', operationError: null });
    try {
      const saved = await updateMovieRecord(updatedMovie);
      set((state) => ({
        movies: state.movies.map((item) =>
          item.id === saved.id ? saved : item
        ),
        activeOperation: null,
      }));
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to update movie.';
      set({
        activeOperation: null,
        operationError: message,
      });
      return false;
    }
  },

  removeMovie: async (id: string) => {
    set({ activeOperation: 'delete', operationError: null });
    try {
      const deletedId = await deleteMovieRecord(id);
      set((state) => ({
        movies: state.movies.filter((item) => item.id !== deletedId),
        activeOperation: null,
      }));
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete movie.';
      set({
        activeOperation: null,
        operationError: message,
      });
      return false;
    }
  },

  clearOperationError: () => set({ operationError: null }),

  login: (username: string, password: string) => {
    const cleanName = username.trim();
    const cleanPass = password.trim();

    if (!cleanName || !cleanPass) {
      set({ authError: 'Please enter both a username and demo passcode.' });
      return false;
    }

    const mockToken = `mock-jwt.${btoa(encodeURIComponent(`${cleanName}:demo-session`))}.sig`;
    const nextSession: AuthSession = { userName: cleanName, token: mockToken };
    writeStoredSession(nextSession);

    set({
      authSession: nextSession,
      authError: null,
    });
    return true;
  },

  logout: () => {
    writeStoredSession(null);
    set({
      authSession: null,
      authError: null,
    });
  },

  clearAuthError: () => set({ authError: null }),
}));
