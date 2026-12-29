import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import api from '../services/api.js';

export default function VerifyEmail() {
  const { token }              = useParams();
  const [status, setStatus]    = useState('loading');
  const [message, setMessage]  = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link.');
      return;
    }
    api
      .get(`/api/auth/verify-email/${token}`)
      .then(() => {
        setStatus('success');
        setMessage('Your email has been verified! You can now log in.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.response?.data?.message ||
            'This verification link is invalid or has expired. Please request a new one.'
        );
      });
  }, [token]);

  return (
    <>
      <Helmet>
        <title>Verify Email — HerbStore</title>
      </Helmet>

      <section className="section-pad">
        <div className="container" style={{ textAlign: 'center', maxWidth: 480 }}>
          {status === 'loading' && <p>Verifying your email…</p>}

          {status === 'success' && (
            <>
              <h1 style={{ color: 'var(--color-primary)' }}>Email Verified</h1>
              <p className="text-muted">{message}</p>
              <Link to="/login" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                Log In
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <h1>Verification Failed</h1>
              <p className="text-muted">{message}</p>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                Register Again
              </Link>
            </>
          )}
        </div>
      </section>
    </>
  );
}
