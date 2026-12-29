import { useState } from 'react';
import { m } from 'framer-motion';
import toast from 'react-hot-toast';
import { subscribeNewsletter } from '../../services/newsletterService.js';

export default function NewsletterCTA() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await subscribeNewsletter(email);
      toast.success('Welcome to the circle.');
      setEmail('');
      setSubmitted(true);
    } catch {
      toast.error('Something went wrong — please try again.');
    }
  };

  return (
    <section style={{ padding: '3.5rem 0 4.5rem', background: 'var(--color-bg)' }}>
      <div className="container">
        <m.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
            color: '#fff',
            borderRadius: 'var(--radius-xl)',
            padding: 'clamp(2.75rem, 5vw, 4rem)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div aria-hidden style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', border: '1px solid rgba(212,168,83,0.10)', top: -120, right: -100, pointerEvents: 'none' }} />
          <div aria-hidden style={{ position: 'absolute', width: 250, height: 250, borderRadius: '50%', border: '1px solid rgba(212,168,83,0.07)', top: -40, right: -20, pointerEvents: 'none' }} />
          <div aria-hidden style={{ position: 'absolute', width: 160, height: 160, borderRadius: '50%', background: 'rgba(212,168,83,0.04)', bottom: -40, left: 60, pointerEvents: 'none' }} />

          <div style={{ position: 'relative' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span aria-hidden style={{ display: 'inline-block', width: 24, height: 1.5, background: 'var(--color-accent)', borderRadius: 1 }} />
              Wellness Circle
            </p>
            <h2 style={{ color: '#fff', margin: '0 0 0.85rem', fontFamily: 'var(--font-display)', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)', lineHeight: 1.18, fontWeight: 700 }}>
              Join the Wellness Circle
            </h2>
            <p style={{ opacity: 0.78, margin: 0, fontSize: '0.97rem', lineHeight: 1.7, maxWidth: 400 }}>
              Rare botanical discoveries, seasonal wellness guides and early access — curated exclusively for our community.
            </p>
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              {['No spam, ever', 'Unsubscribe anytime', 'Member-only offers'].map((t) => (
                <span key={t} style={{ fontSize: '0.78rem', opacity: 0.65, display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ margin: '0 auto 1rem', display: 'block' }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#fff', margin: '0 0 0.5rem' }}>You're in the circle.</p>
              <p style={{ opacity: 0.65, fontSize: '0.88rem' }}>Watch your inbox for your first dispatch.</p>
            </div>
          ) : (
            <form onSubmit={submit} style={{ position: 'relative' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <label htmlFor="newsletter-email" style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: '0.15rem' }}>
                  Your email address
                </label>
                <input
                  id="newsletter-email"
                  data-testid="newsletter-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  style={{
                    width: '100%',
                    padding: '0.95rem 1.25rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid rgba(255,255,255,0.15)',
                    outline: 'none',
                    color: 'var(--color-text)',
                    background: 'rgba(255,255,255,0.97)',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s ease',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-accent)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                />
                <button
                  type="submit"
                  data-testid="newsletter-submit"
                  className="btn"
                  style={{
                    background: 'var(--color-accent)',
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    fontSize: '0.88rem',
                    border: 'none',
                    minHeight: 48,
                  }}
                >
                  Join the Circle
                </button>
              </div>
            </form>
          )}
        </m.div>
      </div>
    </section>
  );
}
