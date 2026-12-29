import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section-pad" style={{ maxWidth: '480px' }}>
      <Helmet>
        <title>Forgot Password — HerbStore</title>
      </Helmet>
      
      <div className="card-surface" style={{ padding: '2.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem', textAlign: 'center' }}>Reset Password</h1>
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Enter your email address and we'll send you a link to reset your password.
        </p>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '1rem', background: '#f0fdf4', borderRadius: '8px', color: '#166534' }}>
            <p style={{ margin: 0, fontWeight: 600 }}>Email Sent!</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Check your inbox for further instructions.</p>
            <Link to="/login" className="btn btn-outline" style={{ marginTop: '1.5rem', width: '100%' }}>Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>Email Address</label>
              <input
                data-testid="forgot-password-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
            </div>
            <button type="submit" data-testid="forgot-password-submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <Link to="/login" style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 600 }}>Back to Login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
