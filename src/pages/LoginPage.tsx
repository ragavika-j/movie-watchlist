import { useState, type SyntheticEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FormField } from '../components/FormField';
import { useWatchlistStore } from '../store/useWatchlistStore';

interface LoginErrors {
  username?: string;
  password?: string;
}

function validate(username: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  const name = username.trim();

  if (!name) {
    errors.username = 'Username is required.';
  } else if (name.length < 3) {
    errors.username = 'Username must be at least 3 characters.';
  }

  if (!password) {
    errors.password = 'Passcode is required.';
  } else if (password.length < 6) {
    errors.password = 'Passcode must be at least 6 characters.';
  }

  return errors;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const authSession = useWatchlistStore((state) => state.authSession);
  const login = useWatchlistStore((state) => state.login);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ username: false, password: false });

  const errors = validate(username, password);
  const isValid = Object.keys(errors).length === 0;
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (authSession) {
    return <Navigate to="/" replace />;
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ username: true, password: true });
    if (!isValid) {
      return;
    }
    if (login(username, password)) {
      navigate(from, { replace: true });
    }
  }

  return (
    <section className="page login-page" aria-labelledby="login-heading">
      <h1 id="login-heading">Log in</h1>
      <p className="page-subtitle">
        Demo only: any username of 3+ characters and a passcode of 6+ characters will work.
      </p>

      <form className="movie-form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="login-username"
          label="Username *"
          error={touched.username ? errors.username : undefined}
        >
          {(controlProps) => (
            <input
              {...controlProps}
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, username: true }))}
            />
          )}
        </FormField>

        <FormField
          id="login-password"
          label="Demo passcode *"
          error={touched.password ? errors.password : undefined}
        >
          {(controlProps) => (
            <input
              {...controlProps}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            />
          )}
        </FormField>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={!isValid}>
            Log in
          </button>
        </div>
      </form>
    </section>
  );
}