import type { MouseEvent, ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useWatchlistStore } from '../store/useWatchlistStore';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const authSession = useWatchlistStore((state) => state.authSession);
  const logout = useWatchlistStore((state) => state.logout);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link" onClick={skipToMain}>
        Skip to main content
      </a>

      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand-logo">
            Movie Watchlist
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link--active' : 'nav-link'
              }
            >
              Watchlist
            </NavLink>

            {authSession && (
              <NavLink
                to="/manage"
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link--active' : 'nav-link'
                }
              >
                Manage Movies
              </NavLink>
            )}

            {authSession ? (
              <div className="auth-controls">
                <span className="auth-badge">Hi, {authSession.userName}</span>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link--active' : 'nav-link'
                }
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <div className="refresh-notice" role="note">
        Changes made to movies are stored in memory only and reset when you refresh the page.
      </div>

      <main id="main-content" className="site-main" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <p>Movie Watchlist SPA · 5COSC026W Advanced Client-Side Development</p>
        </div>
      </footer>
    </div>
  );
}
