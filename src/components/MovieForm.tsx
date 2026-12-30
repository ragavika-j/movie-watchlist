import { useState, type SyntheticEvent } from 'react';
import type { Movie, NewMovieInput, WatchStatus } from '../types/movie';
import { FormField } from './FormField';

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

      <FormField id="movie-title" label="Title *" error={fieldError('title')}>
        {(controlProps) => (
          <input
            {...controlProps}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => touch('title')}
          />
        )}
      </FormField>

      <div className="form-row">
        <FormField id="movie-year" label="Release Year *" error={fieldError('year')}>
          {(controlProps) => (
            <input
              {...controlProps}
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              onBlur={() => touch('year')}
            />
          )}
        </FormField>

        <FormField
          id="movie-runtime"
          label="Runtime (minutes) *"
          error={fieldError('runtimeMinutes')}
        >
          {(controlProps) => (
            <input
              {...controlProps}
              type="number"
              value={runtimeMinutes}
              onChange={(e) => setRuntimeMinutes(e.target.value)}
              onBlur={() => touch('runtimeMinutes')}
            />
          )}
        </FormField>

        <FormField id="movie-rating" label="Rating (0–10) *" error={fieldError('rating')}>
          {(controlProps) => (
            <input
              {...controlProps}
              type="number"
              step="0.1"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              onBlur={() => touch('rating')}
            />
          )}
        </FormField>
      </div>

      <div className="form-row">
        <FormField id="movie-genre" label="Genre *" error={fieldError('genre')}>
          {(controlProps) => (
            <input
              {...controlProps}
              type="text"
              placeholder="e.g. Drama, Thriller"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              onBlur={() => touch('genre')}
            />
          )}
        </FormField>

        <FormField id="movie-director" label="Director *" error={fieldError('director')}>
          {(controlProps) => (
            <input
              {...controlProps}
              type="text"
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              onBlur={() => touch('director')}
            />
          )}
        </FormField>

        <FormField id="movie-status" label="Status">
          {(controlProps) => (
            <select
              {...controlProps}
              value={status}
              onChange={(e) => setStatus(e.target.value as WatchStatus)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <FormField id="movie-notes" label="Notes">
        {(controlProps) => (
          <textarea
            {...controlProps}
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        )}
      </FormField>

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