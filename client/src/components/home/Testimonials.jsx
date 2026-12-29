import { m } from 'framer-motion';
import StarRating from '../ui/StarRating.jsx';

function RatingSummary({ stories }) {
  const avg = stories.reduce((s, t) => s + (t.rating || 5), 0) / stories.length;
  const count = stories.length;

  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    pct: Math.round((stories.filter((t) => (t.rating || 5) === star).length / count) * 100),
  }));

  return (
    <div className="rating-summary">
      <div style={{ textAlign: 'center', padding: '1.5rem', borderRight: '1px solid var(--border-light)' }}>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3.5rem',
            fontWeight: 800,
            color: 'var(--color-primary)',
            lineHeight: 1,
            marginBottom: '0.5rem',
          }}
        >
          {avg.toFixed(1)}
        </div>
        <StarRating rating={avg} size={18} />
        <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '0.4rem' }}>
          {count} review{count !== 1 ? 's' : ''}
        </div>
      </div>

      <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {dist.map(({ star, pct }) => (
          <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--color-muted)', width: 12, textAlign: 'right', flexShrink: 0 }}>{star}</span>
            <span style={{ color: 'var(--color-accent)', fontSize: '0.75rem', flexShrink: 0 }}>★</span>
            <div style={{ flex: 1, height: 6, background: 'var(--border-light)', borderRadius: 3, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${pct}%`,
                  background: pct > 50 ? 'var(--color-primary)' : 'var(--color-beige)',
                  borderRadius: 3,
                  transition: 'width 0.8s ease',
                }}
              />
            </div>
            <span style={{ color: 'var(--color-muted)', width: 30, flexShrink: 0 }}>{pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Testimonials({ content, testimonials: propTestimonials }) {
  const stories = propTestimonials || [];

  if (stories.length === 0) return null;

  return (
    <section className="section-pad" data-testid="testimonials-section" style={{ background: 'var(--color-bg)' }}>
      <div className="container">
          <p
            style={{
              textAlign: 'center',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'var(--color-accent)',
              marginBottom: '0.65rem',
            }}
          >
            From Our Community
          </p>
          <h2
            style={{
              textAlign: 'center',
              marginBottom: '1rem',
              fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
            }}
          >
            {content?.sections?.headings?.testimonials || 'What Our Customers Say'}
          </h2>
          <p
            style={{
              textAlign: 'center',
              color: 'var(--color-muted)',
              maxWidth: 480,
              margin: '0 auto 3rem',
              lineHeight: 1.65,
            }}
          >
            Trusted by customers across India for their daily wellness routines.
          </p>

        <div className="card-surface" style={{ marginBottom: '2.5rem', overflow: 'hidden' }}>
          <RatingSummary stories={stories} />
        </div>

        <div className="testimonials-grid">
          {stories.map((s, idx) => (
            <m.div
              key={idx}
              className="testimonial-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1, ease: 'easeOut' }}
              whileHover={{ y: -5, transition: { duration: 0.22, ease: 'easeOut' } }}
            >
              <div
                aria-hidden
                style={{
                  color: 'var(--color-accent)',
                  fontSize: '2.5rem',
                  lineHeight: 1,
                  marginBottom: '0.75rem',
                  fontFamily: 'Georgia, serif',
                }}
              >
                &ldquo;
              </div>
              <blockquote style={{ margin: 0, flex: 1 }}>
                <p
                  style={{
                    fontStyle: 'italic',
                    fontSize: '0.97rem',
                    lineHeight: 1.75,
                    color: 'var(--color-text)',
                    margin: 0,
                  }}
                >
                  {s.review}
                </p>
              </blockquote>
              <footer
                style={{
                  marginTop: '1.25rem',
                  paddingTop: '1.1rem',
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <StarRating rating={s.rating || 5} size={14} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem', flexWrap: 'wrap', gap: '0.25rem' }}>
                  <div>
                    <cite
                      style={{
                        display: 'block',
                        fontWeight: 700,
                        color: 'var(--color-primary)',
                        fontSize: '0.9rem',
                        fontStyle: 'normal',
                      }}
                    >
                      {s.name}
                    </cite>
                    {s.city && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: 1 }}>
                        {s.city}
                      </div>
                    )}
                  </div>
                </div>
              </footer>
            </m.div>
          ))}
        </div>
      </div>

      <style>{`
        .rating-summary {
          display: flex;
          align-items: stretch;
        }
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .testimonial-card {
          background: #fff;
          padding: 1.75rem;
          border-radius: var(--radius);
          border: 1px solid var(--border-light);
          box-shadow: 0 2px 12px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          transition: box-shadow 0.3s ease;
        }
        .testimonial-card:hover {
          box-shadow: var(--shadow-hover);
        }
        @media (max-width: 768px) {
          .testimonials-grid {
            grid-template-columns: 1fr;
          }
          .rating-summary {
            flex-direction: column;
          }
          .rating-summary > div:first-child {
            border-right: none !important;
            border-bottom: 1px solid var(--border-light);
          }
        }
      `}</style>
    </section>
  );
}
