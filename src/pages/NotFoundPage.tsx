import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="page not-found-page" aria-labelledby="not-found-heading">
      <div className="state-box">
        <h1 id="not-found-heading">Page Not Found</h1>
        <p>The page you are looking for does not exist or may have been moved.</p>
        <Link to="/" className="btn btn--primary">
          Back to Watchlist
        </Link>
      </div>
    </section>
  );
}