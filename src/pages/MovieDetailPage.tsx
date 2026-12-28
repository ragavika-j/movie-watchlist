import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useWatchlistStore } from '../store/useWatchlistStore';

export function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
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

  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const showLoading = isLoading || !hasLoadedOnce;
  const movie = movies.find((item) => item.id === id);

  async function handleDelete() {
    if (!movie) {
      return;
    }
    const deleted = await removeMovie(movie.id);
    setConfirmDelete(false);
    if (deleted) {
      navigate('/');
    }
  }

  return (
    <section className="page detail-page" aria-labelledby="detail-heading">
      <div className="detail-page__back">
        <Link to="/" className="btn btn--secondary">
          ← Back to Watchlist
        </Link>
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
          <p>Loading movie details...</p>
        </div>
      )}

      {!showLoading && loadError && (
        <div className="state-box state-box--error" role="alert">
          <p>Unable to load movie details: {loadError}</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => void loadMovies(true)}
          >
            Retry
          </button>
        </div>
      )}

      {!showLoading && !loadError && !movie && (
        <div className="state-box" role="alert">
          <h1 id="detail-heading">Movie Not Found</h1>
          <p>We could not find a movie matching ID &ldquo;{id}&rdquo;.</p>
          <Link to="/" className="btn btn--primary">
            Return to Watchlist
          </Link>
        </div>
      )}

      {!showLoading && !loadError && movie && (
        <article className="detail-card">
          <div className="detail-card__top">
            <span className={`status-badge status-badge--${movie.status.toLowerCase()}`}>
              {movie.status}
            </span>
            <span className="detail-card__rating">★ {movie.rating.toFixed(1)} / 10</span>
          </div>

          <h1 id="detail-heading">{movie.title}</h1>

          <dl className="detail-grid">
            <div>
              <dt>Release Year</dt>
              <dd>{movie.year}</dd>
            </div>
            <div>
              <dt>Genre</dt>
              <dd>{movie.genre}</dd>
            </div>
            <div>
              <dt>Director</dt>
              <dd>{movie.director}</dd>
            </div>
            <div>
              <dt>Runtime</dt>
              <dd>{movie.runtimeMinutes} minutes</dd>
            </div>
          </dl>

          <div className="detail-card__notes">
            <h2>Personal Notes</h2>
            <p>{movie.notes || 'No personal notes added for this movie yet.'}</p>
          </div>

          {authSession && (
            <div className="detail-card__actions">
              <Link to="/manage" state={{ editMovieId: movie.id }} className="btn btn--outline">
                Edit in Manage View
              </Link>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => setConfirmDelete(true)}
              >
                Delete Movie
              </button>
            </div>
          )}
        </article>
      )}

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete Movie"
        message={
          movie
            ? `Delete "${movie.title}" from your watchlist? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        isProcessing={activeOperation === 'delete'}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}