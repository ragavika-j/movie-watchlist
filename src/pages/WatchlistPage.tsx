import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MovieCard } from '../components/MovieCard';
import { useWatchlistStore } from '../store/useWatchlistStore';
import type { Movie, WatchStatus } from '../types/movie';

interface WatchlistPageProps {
  onSelectEdit?: (movie: Movie) => void;
}

export function WatchlistPage({ onSelectEdit }: WatchlistPageProps) {
  const movies = useWatchlistStore((state) => state.movies);
  const isLoading = useWatchlistStore((state) => state.isLoading);
  const loadError = useWatchlistStore((state) => state.loadError);
  const hasLoadedOnce = useWatchlistStore((state) => state.hasLoadedOnce);
  const activeOperation = useWatchlistStore((state) => state.activeOperation);
  const operationError = useWatchlistStore((state) => state.operationError);
  const authSession = useWatchlistStore((state) => state.authSession);
  const loadMovies = useWatchlistStore((state) => state.loadMovies);
  const removeMovie = useWatchlistStore((state) => state.removeMovie);
  const clearOperationError = useWatchlistStore((state) => state.clearOperationError);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | WatchStatus>('All');
  const [movieToDelete, setMovieToDelete] = useState<Movie | null>(null);

  const showLoading = isLoading || !hasLoadedOnce;

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const genres = useMemo(() => {
    const unique = new Set(movies.map((m) => m.genre));
    return ['All', ...Array.from(unique).sort()];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesQuery =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.director.toLowerCase().includes(q) ||
        movie.genre.toLowerCase().includes(q);

      const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
      const matchesStatus = selectedStatus === 'All' || movie.status === selectedStatus;

      return matchesQuery && matchesGenre && matchesStatus;
    });
  }, [movies, searchQuery, selectedGenre, selectedStatus]);

  async function handleConfirmDelete() {
    if (!movieToDelete) {
      return;
    }
    await removeMovie(movieToDelete.id);
    setMovieToDelete(null);
  }

  return (
    <section className="page watchlist-page" aria-labelledby="watchlist-heading">
      <div className="page-header">
        <div>
          <h1 id="watchlist-heading">Movie Watchlist</h1>
          <p className="page-subtitle">
            Browse, search, and filter movies or manage your personal list.
          </p>
        </div>

        {authSession && (
          <Link to="/manage" className="btn btn--primary">
            + Add / Manage Movies
          </Link>
        )}
      </div>

      <div className="filters-bar" role="search" aria-label="Filter movies">
        <div className="form-field">
          <label htmlFor="search-movies">Search by title, director, or genre</label>
          <input
            id="search-movies"
            type="search"
            placeholder="e.g. Vikram, Mani Ratnam, Thriller"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-genre">Genre</label>
          <select
            id="filter-genre"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as 'All' | WatchStatus)}
          >
            <option value="All">All</option>
            <option value="Watchlist">Watchlist</option>
            <option value="Watching">Watching</option>
            <option value="Watched">Watched</option>
          </select>
        </div>
      </div>

      {operationError && (
        <div className="alert alert--error" role="alert">
          <span>{operationError}</span>
          <button type="button" className="btn btn--sm" onClick={clearOperationError}>
            Dismiss
          </button>
        </div>
      )}

      {showLoading && (
        <div className="state-box" role="status" aria-live="polite">
          <p>Loading movies...</p>
        </div>
      )}

      {!showLoading && loadError && (
        <div className="state-box state-box--error" role="alert">
          <p>Could not load movies: {loadError}</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => void loadMovies(true)}
          >
            Try Again
          </button>
        </div>
      )}

      {!showLoading && !loadError && filteredMovies.length === 0 && (
        <div className="state-box" role="status">
          <p>No movies match your current search or filter criteria.</p>
          {(searchQuery || selectedGenre !== 'All' || selectedStatus !== 'All') && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('All');
                setSelectedStatus('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {!showLoading && !loadError && filteredMovies.length > 0 && (
        <div className="movie-grid">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isAuthenticated={Boolean(authSession)}
              onEdit={onSelectEdit}
              onDelete={(target) => setMovieToDelete(target)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(movieToDelete)}
        title="Delete Movie"
        message={
          movieToDelete
            ? `Are you sure you want to remove "${movieToDelete.title}" (${movieToDelete.year}) from your watchlist?`
            : ''
        }
        confirmLabel="Delete"
        isProcessing={activeOperation === 'delete'}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setMovieToDelete(null)}
      />
    </section>
  );
}