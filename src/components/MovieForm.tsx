import { useEffect, useState, type FormEvent } from 'react';
import type { Movie, NewMovieInput, WatchStatus } from '../types/movie';

interface MovieFormProps {
  initialMovie?: Movie | null;
  isSubmitting: boolean;
  onSubmit: (data: NewMovieInput) => Promise<boolean>;
  onCancel?: () => void;
}

interface FormErrors {
  title?: string;
  year?: string;
  genre?: string;
  director?: string;
  runtimeMinutes?: string;
  rating?: string;
}

const STATUS_OPTIONS: WatchStatus[] = ['Watchlist', 'Watching', 'Watched'];

export function MovieForm({
  initialMovie = null,
  isSubmitting,
  onSubmit,
  onCancel,
}: MovieFormProps) {
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('2024');
  const [genre, setGenre] = useState('');
  const [director, setDirector] = useState('');
  const [runtimeMinutes, setRuntimeMinutes] = useState('120');
  const [rating, setRating] = useState('8.0');
  const [status, setStatus] = useState<WatchStatus>('Watchlist');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (initialMovie) {
      setTitle(initialMovie.title);
      setYear(String(initialMovie.year));
      setGenre(initialMovie.genre);
      setDirector(initialMovie.director);
      setRuntimeMinutes(String(initialMovie.runtimeMinutes));
      setRating(String(initialMovie.rating));
      setStatus(initialMovie.status);
      setNotes(initialMovie.notes);
    } else {
      setTitle('');
      setYear('2024');
      setGenre('');
      setDirector('');
      setRuntimeMinutes('120');
      setRating('8.0');
      setStatus('Watchlist');
      setNotes('');
    }
    setErrors({});
  }, [initialMovie]);

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const parsedYear = Number(year);
    const parsedRuntime = Number(runtimeMinutes);
    const parsedRating = Number(rating);

    if (!title.trim()) {
      nextErrors.title = 'Movie title is required.';
    }

    if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > 2100) {
      nextErrors.year = 'Enter a valid release year (1888–2100).';
    }

    if (!genre.trim()) {
      nextErrors.genre = 'Genre is required.';
    }

    if (!director.trim()) {
      nextErrors.director = 'Director name is required.';
    }

    if (!Number.isInteger(parsedRuntime) || parsedRuntime <= 0) {
      nextErrors.runtimeMinutes = 'Runtime must be a positive whole number.';
    }

    if (Number.isNaN(parsedRating) || parsedRating < 0 || parsedRating > 10) {
      nextErrors.rating = 'Rating must be between 0.0 and 10.0.';
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload: NewMovieInput = {
      title: title.trim(),
      year: Number(year),
      genre: genre.trim(),
      director: director.trim(),
      runtimeMinutes: Number(runtimeMinutes),
      rating: Number(rating),
      status,
      notes: notes.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialMovie) {
      setTitle('');
      setYear('2024');
      setGenre('');
      setDirector('');
      setRuntimeMinutes('120');
      setRating('8.0');
      setStatus('Watchlist');
      setNotes('');
      setErrors({});
    }
  }

  return (
    <form className="movie-form" onSubmit={handleSubmit} noValidate>
      <h2>{initialMovie ? `Edit "${initialMovie.title}"` : 'Add a Movie to Watchlist'}</h2>

      <div className="form-field">
        <label htmlFor="movie-title">Title *</label>
        <input
          id="movie-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'error-title' : undefined}
        />
        {errors.title && (
          <span id="error-title" className="form-error" role="alert">
            {errors.title}
          </span>
        )}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="movie-year">Release Year *</label>
          <input
            id="movie-year"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-invalid={Boolean(errors.year)}
            aria-describedby={errors.year ? 'error-year' : undefined}
          />
          {errors.year && (
            <span id="error-year" className="form-error" role="alert">
              {errors.year}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="movie-runtime">Runtime (minutes) *</label>
          <input
            id="movie-runtime"
            type="number"
            value={runtimeMinutes}
            onChange={(e) => setRuntimeMinutes(e.target.value)}
            aria-invalid={Boolean(errors.runtimeMinutes)}
            aria-describedby={errors.runtimeMinutes ? 'error-runtime' : undefined}
          />
          {errors.runtimeMinutes && (
            <span id="error-runtime" className="form-error" role="alert">
              {errors.runtimeMinutes}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="movie-rating">Rating (0–10) *</label>
          <input
            id="movie-rating"
            type="number"
            step="0.1"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={errors.rating ? 'error-rating' : undefined}
          />
          {errors.rating && (
            <span id="error-rating" className="form-error" role="alert">
              {errors.rating}
            </span>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="movie-genre">Genre *</label>
          <input
            id="movie-genre"
            type="text"
            placeholder="e.g. Drama, Thriller"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            aria-invalid={Boolean(errors.genre)}
            aria-describedby={errors.genre ? 'error-genre' : undefined}
          />
          {errors.genre && (
            <span id="error-genre" className="form-error" role="alert">
              {errors.genre}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="movie-director">Director *</label>
          <input
            id="movie-director"
            type="text"
            value={director}
            onChange={(e) => setDirector(e.target.value)}
            aria-invalid={Boolean(errors.director)}
            aria-describedby={errors.director ? 'error-director' : undefined}
          />
          {errors.director && (
            <span id="error-director" className="form-error" role="alert">
              {errors.director}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="movie-status">Status</label>
          <select
            id="movie-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as WatchStatus)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="movie-notes">Notes</label>
        <textarea
          id="movie-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : initialMovie
              ? 'Save Changes'
              : 'Add Movie'}
        </button>

        {onCancel && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}