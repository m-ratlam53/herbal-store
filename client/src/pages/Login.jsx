import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import BrandLogo from '../components/brand/BrandLogo.jsx';

const TEA_IMAGE =
  'https://images.unsplash.com/photo-1471879832106-c7ab9e0cee23?auto=format&fit=crop&w=800&q=80';

function EyeOpenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const user = await login({ email, password });
      toast.success('Welcome back', { id: 'login-success' });
      const isAdminPath = from.startsWith('/admin');
      const dest =
        user?.role === 'admin'
          ? (isAdminPath ? from : '/admin')
          : (isAdminPath ? '/account' : from);
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — HerbStore</title>
      </Helmet>

      <div className="login-page-bg">
        <div className="login-card">
          <div className="login-image-panel" aria-hidden="true">
            <img
              src={TEA_IMAGE}
              alt=""
              crossOrigin="anonymous"
              fetchpriority="high"
              decoding="async"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 30%',
                display: 'block',
              }}
            />
          </div>

          <div className="login-form-panel">
            <div style={{ marginBottom: '1.1rem', display: 'flex', justifyContent: 'center' }}>
              <BrandLogo height={56} asLink={false} variant="dark" />
            </div>

            <h1 className="login-heading">Welcome back</h1>

            <form onSubmit={submit} style={{ width: '100%', display: 'grid', gap: '1rem' }}>
              <label className="login-label">
                Email
                <input
                  data-testid="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                  className="login-input"
                />
              </label>

              <div style={{ display: 'grid', gap: '0.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="login-label-text">Password</span>
                  <Link to="/forgot-password" className="login-forgot-link">
                    Forgot Password?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    data-testid="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="login-input login-input-pw"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="login-eye-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOpenIcon /> : <EyeOffIcon />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                data-testid="login-submit"
                className="btn btn-primary login-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <p className="login-register-text">
              New here?{' '}
              <Link to="/register" state={{ from: location.state?.from }} className="login-register-link">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .login-page-bg {
          min-height: calc(100vh - 64px);
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f4ede0;
          padding: 2rem 1rem;
        }

        .login-card {
          display: flex;
          max-width: 840px;
          width: 100%;
          border: 7px solid #9b7240;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 12px 48px rgba(0, 0, 0, 0.18), 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .login-image-panel {
          flex: 1 1 0;
          min-height: 520px;
          overflow: hidden;
          display: none;
          position: relative;
        }

        .login-form-panel {
          flex: 1 1 0;
          background: #fff;
          padding: 3rem 2.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }

        .login-heading {
          font-size: 1.65rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 1.75rem;
          text-align: center;
          letter-spacing: -0.01em;
        }

        .login-label {
          display: grid;
          gap: 0.4rem;
          font-size: 0.88rem;
          font-weight: 500;
          color: #444;
          width: 100%;
        }

        .login-label-text {
          font-size: 0.88rem;
          font-weight: 500;
          color: #444;
        }

        .login-input {
          width: 100%;
          padding: 0.7rem 0.95rem;
          border-radius: 8px;
          border: 1.5px solid #ddd;
          font-size: 0.95rem;
          color: #1a1a1a;
          background: #fafafa;
          box-sizing: border-box;
          transition: border-color 0.18s;
          outline: none;
        }
        .login-input:focus {
          border-color: var(--color-primary);
          background: #fff;
        }

        .login-input-pw {
          padding-right: 2.8rem;
        }

        .login-eye-btn {
          position: absolute;
          right: 0.8rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #aaa;
          padding: 0;
          display: flex;
          align-items: center;
          line-height: 1;
        }
        .login-eye-btn:hover {
          color: #555;
        }

        .login-forgot-link {
          font-size: 0.8rem;
          color: var(--color-primary);
          font-weight: 600;
          text-decoration: none;
        }
        .login-forgot-link:hover {
          text-decoration: underline;
        }

        .login-submit-btn {
          width: 100%;
          padding: 0.82rem;
          font-size: 1rem;
          font-weight: 600;
          margin-top: 0.25rem;
          letter-spacing: 0.02em;
        }

        .login-register-text {
          margin-top: 1.5rem;
          font-size: 0.88rem;
          color: #666;
          text-align: center;
        }

        .login-register-link {
          color: var(--color-primary);
          font-weight: 600;
          text-decoration: none;
        }
        .login-register-link:hover {
          text-decoration: underline;
        }

        @media (min-width: 600px) {
          .login-image-panel {
            display: block;
          }
        }

        @media (max-width: 599px) {
          .login-form-panel {
            padding: 2.5rem 1.5rem;
          }
          .login-card {
            border-width: 5px;
            border-radius: 14px;
          }
        }
      `}</style>
    </>
  );
}
