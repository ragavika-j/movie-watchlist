import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MovieCard } from '../components/MovieCard';
import { MovieForm } from '../components/MovieForm';
import { useWatchlistStore } from '../store/useWatchlistStore';
import type { Movie, NewMovieInput } from '../types/movie';

interface ManageLocationState {
  editMovieId?: string;
}

export function ManagePage() {
  const location = useLocation();
  const initialEditId =
    (location.state as ManageLocationState | null)?.editMovieId ?? null;

  const movies = useWatchlistStore((state) => state.movies);
  const isLoading = useWatchlistStore((state) => state.isLoading);
  const loadError = useWatchlistStore((state) => state.loadError);
  const hasLoadedOnce = useWatchlistStore((state) => state.hasLoadedOnce);
  const activeOperation = useWatchlistStore((state) => state.activeOperation);
  const operationError = useWatchlistStore((state) => state.operationError);
  const loadMovies = useWatchlistStore((state) => state.loadMovies);
  const addMovie = useWatchlistStore((state) => state.addMovie);
  const editMovie = useWatchlistStore((state) => state.editMovie);
  const removeMovie = useWatchlistStore((state) => state.removeMovie);
  const clearOperationError = useWatchlistStore((state) => state.clearOperationError);

  const [editingId, setEditingId] = useState<string | null>(initialEditId);
  const [movieToDelete, setMovieToDelete] = useState<Movie | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const isReady = hasLoadedOnce && !isLoading && !loadError;
  const editingMovie = movies.find((item) => item.id === editingId) ?? null;
  const isSaving = activeOperation === 'create' || activeOperation === 'update';

  async function handleSubmit(data: NewMovieInput): Promise<boolean> {
    setNotice(null);
    const succeeded = editingMovie
      ? await editMovie({ ...data, id: editingMovie.id })
      : await addMovie(data);

    if (succeeded) {
      setNotice(
        editingMovie ? `"${data.title}" was updated.` : `"${data.title}" was added.`
      );
      setEditingId(null);
    }
    return succeeded;
  }

  function handleEdit(movie: Movie) {
    setNotice(null);
    setEditingId(movie.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleConfirmDelete() {
    if (!movieToDelete) {
      return;
    }
    const { id, title } = movieToDelete;
    const deleted = await removeMovie(id);
    if (deleted) {
      setMovieToDelete(null);
      setNotice(`"${title}" was deleted.`);
    }
  }

  return (
    <section className="page manage-page" aria-labelledby="manage-heading">
      <div className="page-header">
        <div>
          <h1 id="manage-heading">Manage Movies</h1>
          <p className="page-subtitle">
            Add, edit or delete movies. Changes are kept in memory only and reset when the page is refreshed.
          </p>
        </div>
      </div>

      {notice && (
        <div className="alert alert--success" role="status">
          <span>{notice}</span>
          <button type="button" className="btn btn--sm" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      {operationError && (
        <div className="alert alert--error" role="alert">
          <span>{operationError}</span>
          <button type="button" className="btn btn--sm" onClick={clearOperationError}>
            Dismiss
          </button>
        </div>
      )}

      {isLoading && (
        <div className="state-box" role="status" aria-live="polite">
          <p>Loading movies...</p>
        </div>
      )}

      {!isLoading && loadError && (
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

      {isReady && (
        <>
          <MovieForm
            key={editingMovie?.id ?? 'new'}
            initialMovie={editingMovie}
            isSubmitting={isSaving}
            onSubmit={handleSubmit}
            onCancel={editingMovie ? () => setEditingId(null) : undefined}
          />

          <h2>Your movies ({movies.length})</h2>

          {movies.length === 0 ? (
            <div className="state-box" role="status">
              <p>Your watchlist is empty. Add your first movie using the form above.</p>
            </div>
          ) : (
            <div className="movie-grid">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isAuthenticated
                  onEdit={handleEdit}
                  onDelete={setMovieToDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(movieToDelete)}
        title="Delete Movie"
        message={
          movieToDelete
            ? `Delete "${movieToDelete.title}" (${movieToDelete.year}) from your watchlist? This cannot be undone.`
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