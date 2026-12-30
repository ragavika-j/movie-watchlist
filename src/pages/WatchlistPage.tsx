import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MovieCard } from '../components/MovieCard';
import { StateBox } from '../components/StateBox';
import { useWatchlistStore } from '../store/useWatchlistStore';
import type { Movie, WatchStatus } from '../types/movie';

interface WatchlistPageProps {
  onSelectEdit?: (movie: Movie) => void;
}

export function WatchlistPage({ onSelectEdit }: WatchlistPageProps) {
  const navigate = useNavigate();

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

  // F4: Derive effective genre without calling setState inside useEffect
  const activeGenre =
    selectedGenre !== 'All' && !genres.includes(selectedGenre) ? 'All' : selectedGenre;

  const hasActiveFilters =
    searchQuery !== '' || activeGenre !== 'All' || selectedStatus !== 'All';

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesQuery =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.director.toLowerCase().includes(q) ||
        movie.genre.toLowerCase().includes(q);

      const matchesGenre = activeGenre === 'All' || movie.genre === activeGenre;
      const matchesStatus = selectedStatus === 'All' || movie.status === selectedStatus;

      return matchesQuery && matchesGenre && matchesStatus;
    });
  }, [movies, searchQuery, activeGenre, selectedStatus]);

  function resetFilters() {
    setSearchQuery('');
    setSelectedGenre('All');
    setSelectedStatus('All');
  }

  function handleEditMovie(movie: Movie) {
    if (onSelectEdit) {
      onSelectEdit(movie);
      return;
    }
    navigate(`/manage?edit=${encodeURIComponent(movie.id)}`);
  }

  async function handleConfirmDelete() {
    if (!movieToDelete) {
      return;
    }
    const target = movieToDelete;
    const deleted = await removeMovie(target.id);
    setMovieToDelete(null);

    if (
      deleted &&
      selectedGenre === target.genre &&
      !movies.some((movie) => movie.id !== target.id && movie.genre === target.genre)
    ) {
      setSelectedGenre('All');
    }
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
            value={activeGenre}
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

      {showLoading && <StateBox variant="loading" message="Loading movies..." />}

      {!showLoading && loadError && (
        <StateBox variant="error" message={`Could not load movies: ${loadError}`}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => void loadMovies(true)}
          >
            Try Again
          </button>
        </StateBox>
      )}

      {!showLoading && !loadError && filteredMovies.length === 0 && (
        <StateBox
          variant="empty"
          message="No movies match your current search or filter criteria."
        >
          {hasActiveFilters && (
            <button type="button" className="btn btn--secondary" onClick={resetFilters}>
              Reset Filters
            </button>
          )}
        </StateBox>
      )}

      {!showLoading && !loadError && filteredMovies.length > 0 && (
        <div className="movie-grid">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isAuthenticated={Boolean(authSession)}
              onEdit={handleEditMovie}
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
