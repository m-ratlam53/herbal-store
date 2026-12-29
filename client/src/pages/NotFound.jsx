import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>404 — Page Not Found | HerbStore</title>
      </Helmet>
      <div 
        style={{ 
          minHeight: '60vh', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center'
        }}
      >
        <h1 style={{ fontSize: '6rem', color: 'var(--color-accent)', margin: 0 }}>404</h1>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Page Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', maxWidth: '400px', marginBottom: '2.5rem' }}>
          The botanical path you're looking for doesn't exist. Let's get you back to the roots.
        </p>
        <Link to="/" className="btn btn-primary">
          Return Home
        </Link>
      </div>
    </>
  );
}
