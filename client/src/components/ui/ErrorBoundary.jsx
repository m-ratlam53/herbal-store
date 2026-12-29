import React from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: '#F5F1E8',
          color: '#2D5016',
          fontFamily: 'Georgia, serif'
        }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Something went wrong.</h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', maxWidth: '600px', color: '#6B6B5B' }}>
            We're sorry for the inconvenience. A technical error has occurred. 
            Our team has been notified and we're working to fix it.
          </p>
          <Link 
            to="/" 
            onClick={() => this.setState({ hasError: false })}
            style={{
              backgroundColor: '#2D5016',
              color: '#FFF',
              padding: '0.75rem 2rem',
              borderRadius: '4px',
              textDecoration: 'none',
              fontWeight: 600,
              transition: 'opacity 0.2s'
            }}
            onMouseOver={(e) => e.target.style.opacity = '0.9'}
            onMouseOut={(e) => e.target.style.opacity = '1'}
          >
            Go to Homepage
          </Link>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
