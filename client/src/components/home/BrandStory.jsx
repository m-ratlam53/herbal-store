import { Link } from 'react-router-dom';
import { m } from 'framer-motion';

function FarmIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22V12" />
      <path d="M20 10c-4 0-8 2-8 8" />
      <path d="M4 10c4 0 8 2 8 8" />
      <path d="M12 10V2" />
    </svg>
  );
}

function LabIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3h6" />
      <path d="M8 3v8.5L3 21h18L16 11.5V3" />
      <path d="M9 16c.83-1.5 2.17-2 3-2s2.17.5 3 2" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

const ICONS = [FarmIcon, LabIcon, LeafIcon];

const FALLBACK_USPS = [
  {
    title: 'Farm-Direct Sourcing',
    sub: 'Direct partnerships with small-scale farmers across 6 states.',
  },
  {
    title: 'Cold-Process Manufacturing',
    sub: 'Low-heat techniques that preserve full-spectrum plant bioactives.',
  },
  {
    title: 'Batch-Tested Purity',
    sub: 'Every lot tested for heavy metals, pesticides and microbial count.',
  },
];

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=800';
const FALLBACK_HEADLINE = 'The Story Behind the Store';
const FALLBACK_BODY =
  "HerbStore is a demo brand created for this template. This section is where a store tells its origin story: who started it, what it stands for, and why customers should trust it.\n\nThe text, headline, image and highlights shown here are all editable from the admin panel under Site Content, so a store owner can update them without touching the code.\n\nReplace this placeholder with your own story.";

export default function BrandStory({ content }) {
  const adminImage = content?.brandStory?.image;
  const imgSrc = adminImage || FALLBACK_IMG;
  const usps = content?.brandStory?.usps?.length
    ? content.brandStory.usps.map((u, i) => ({ Icon: ICONS[i % ICONS.length], title: u.title, sub: u.description }))
    : FALLBACK_USPS.map((u, i) => ({ ...u, Icon: ICONS[i % ICONS.length] }));

  return (
    <section className="section-pad" style={{ background: 'var(--color-bg)' }}>
      <div className="container">
        <div className="brand-story-grid">
          <m.div
            className="brand-story-image"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={imgSrc}
              alt="Botanical sourcing — fresh herbs laid on natural linen"
              loading="lazy"
              width="800"
              height="1000"
            />
          </m.div>

          <m.div
            className="brand-story-content"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <p
              style={{
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'var(--color-accent)',
                marginBottom: '0.75rem',
              }}
            >
              Our Story
            </p>
            <h2
              style={{
                fontSize: 'clamp(1.9rem, 3.8vw, 2.9rem)',
                marginBottom: '1.25rem',
                lineHeight: 1.15,
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
              }}
            >
              {content?.sections?.headings?.brandStory || FALLBACK_HEADLINE}
            </h2>
            <p
              style={{
                fontSize: '1.05rem',
                lineHeight: 1.75,
                color: 'var(--color-muted)',
                marginBottom: '2rem',
                whiteSpace: 'pre-line',
              }}
            >
              {content?.brandStory?.body || FALLBACK_BODY}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginBottom: '2.5rem' }}>
              {usps.map((usp) => (
                <div
                  key={usp.title}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.9rem' }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: 'rgba(27,67,50,0.07)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--color-primary)',
                      flexShrink: 0,
                    }}
                  >
                    <usp.Icon />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-primary)' }}>
                      {usp.title}
                    </p>
                    <p style={{ margin: '0.1rem 0 0', fontSize: '0.84rem', color: 'var(--color-muted)' }}>
                      {usp.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/about" className="btn btn-primary">
              Read Our Full Story
            </Link>
          </m.div>
        </div>
      </div>

      <style>{`
        .brand-story-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5rem;
          align-items: center;
        }
        .brand-story-image {
          position: relative;
        }
        .brand-story-image img {
          width: 100%;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          display: block;
          aspect-ratio: 4/5;
          object-fit: cover;
        }
        .brand-story-image::after {
          content: '';
          position: absolute;
          inset: 16px -16px -16px 16px;
          border-radius: var(--radius-lg);
          border: 1.5px solid var(--color-beige);
          z-index: -1;
          pointer-events: none;
        }
        @media (max-width: 900px) {
          .brand-story-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .brand-story-image { order: 2; }
          .brand-story-image::after { display: none; }
          .brand-story-image img {
            aspect-ratio: 3/2;
            max-height: 280px;
          }
          .brand-story-content { order: 1; }
        }
      `}</style>
    </section>
  );
}
