import { useState, type SyntheticEvent } from 'react';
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

type FieldName = keyof FormErrors;
type Touched = Partial<Record<FieldName, boolean>>;

const STATUS_OPTIONS: WatchStatus[] = ['Watchlist', 'Watching', 'Watched'];

function toNumber(value: string): number {
  return value.trim() === '' ? NaN : Number(value);
}

export function MovieForm({
  initialMovie = null,
  isSubmitting,
  onSubmit,
  onCancel,
}: MovieFormProps) {
  const [title, setTitle] = useState(initialMovie?.title ?? '');
  const [year, setYear] = useState(initialMovie ? String(initialMovie.year) : '2024');
  const [genre, setGenre] = useState(initialMovie?.genre ?? '');
  const [director, setDirector] = useState(initialMovie?.director ?? '');
  const [runtimeMinutes, setRuntimeMinutes] = useState(
    initialMovie ? String(initialMovie.runtimeMinutes) : '120'
  );
  const [rating, setRating] = useState(initialMovie ? String(initialMovie.rating) : '8.0');
  const [status, setStatus] = useState<WatchStatus>(initialMovie?.status ?? 'Watchlist');
  const [notes, setNotes] = useState(initialMovie?.notes ?? '');
  const [touched, setTouched] = useState<Touched>({});

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const parsedYear = toNumber(year);
    const parsedRuntime = toNumber(runtimeMinutes);
    const parsedRating = toNumber(rating);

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

  const errors = validate();
  const isValid = Object.keys(errors).length === 0;

  function touch(field: FieldName) {
    setTouched((previous) => ({ ...previous, [field]: true }));
  }

  function fieldError(field: FieldName): string | undefined {
    return touched[field] ? errors[field] : undefined;
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    setTouched({
      title: true,
      year: true,
      genre: true,
      director: true,
      runtimeMinutes: true,
      rating: true,
    });
    if (!isValid) {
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
      setTouched({});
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
          onBlur={() => touch('title')}
          aria-invalid={Boolean(fieldError('title'))}
          aria-describedby={fieldError('title') ? 'error-title' : undefined}
        />
        {fieldError('title') && (
          <span id="error-title" className="form-error" role="alert">
            {fieldError('title')}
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
            onBlur={() => touch('year')}
            aria-invalid={Boolean(fieldError('year'))}
            aria-describedby={fieldError('year') ? 'error-year' : undefined}
          />
          {fieldError('year') && (
            <span id="error-year" className="form-error" role="alert">
              {fieldError('year')}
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
            onBlur={() => touch('runtimeMinutes')}
            aria-invalid={Boolean(fieldError('runtimeMinutes'))}
            aria-describedby={fieldError('runtimeMinutes') ? 'error-runtime' : undefined}
          />
          {fieldError('runtimeMinutes') && (
            <span id="error-runtime" className="form-error" role="alert">
              {fieldError('runtimeMinutes')}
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
            onBlur={() => touch('rating')}
            aria-invalid={Boolean(fieldError('rating'))}
            aria-describedby={fieldError('rating') ? 'error-rating' : undefined}
          />
          {fieldError('rating') && (
            <span id="error-rating" className="form-error" role="alert">
              {fieldError('rating')}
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
            onBlur={() => touch('genre')}
            aria-invalid={Boolean(fieldError('genre'))}
            aria-describedby={fieldError('genre') ? 'error-genre' : undefined}
          />
          {fieldError('genre') && (
            <span id="error-genre" className="form-error" role="alert">
              {fieldError('genre')}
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
            onBlur={() => touch('director')}
            aria-invalid={Boolean(fieldError('director'))}
            aria-describedby={fieldError('director') ? 'error-director' : undefined}
          />
          {fieldError('director') && (
            <span id="error-director" className="form-error" role="alert">
              {fieldError('director')}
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

      {!isValid && (
        <p className="form-hint">Complete all required fields (*) correctly to enable saving.</p>
      )}

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSubmitting || !isValid}
        >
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