import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="page-container centered">
      <div className="select-card">
        <div className="select-card-icon">🏐</div>
        <h2>404 – Page not found</h2>
        <p className="select-card-hint">
          The page you are looking for does not exist.
        </p>
        <Link to="/" className="btn-primary" style={{ display: 'inline-block', marginTop: '0.5rem' }}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
