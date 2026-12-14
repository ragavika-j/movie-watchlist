import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';

interface MovieCardProps {
  movie: Movie;
  isAuthenticated: boolean;
  onEdit?: (movie: Movie) => void;
  onDelete?: (movie: Movie) => void;
}

export function MovieCard({
  movie,
  isAuthenticated,
  onEdit,
  onDelete,
}: MovieCardProps) {
  return (
    <article className="movie-card" aria-labelledby={`movie-title-${movie.id}`}>
      <div className="movie-card__header">
        <span className={`status-badge status-badge--${movie.status.toLowerCase()}`}>
          {movie.status}
        </span>
        <span className="movie-card__rating" aria-label={`Rating ${movie.rating} out of 10`}>
          ★ {movie.rating.toFixed(1)}
        </span>
      </div>

      <h3 id={`movie-title-${movie.id}`} className="movie-card__title">
        <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
      </h3>

      <p className="movie-card__meta">
        {movie.year} · {movie.genre} · {movie.runtimeMinutes} mins
      </p>
      <p className="movie-card__director">Directed by {movie.director}</p>

      {movie.notes && <p className="movie-card__notes">{movie.notes}</p>}

      <div className="movie-card__actions">
        <Link to={`/movies/${movie.id}`} className="btn btn--secondary">
          View Details
        </Link>

        {isAuthenticated && onEdit && (
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => onEdit(movie)}
          >
            Edit
          </button>
        )}

        {isAuthenticated && onDelete && (
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => onDelete(movie)}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}