import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { m } from 'framer-motion';
import api from '../../services/api.js';

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const cardVariants = {
  hidden: { y: 22 },
  visible: { y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function CategorySection({ content }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/categories')
      .then(({ data }) => {
        setCategories(data.filter((c) => c.isActive && c.productCount !== 0));
        setLoading(false);
      })
      .catch(() => {
        setCategories([]);
        setLoading(false);
      });
  }, []);

  if (!loading && categories.length === 0) return null;

  return (
    <section className="section-pad" data-testid="categories-section" style={{ background: 'var(--color-bg)' }}>
      <div className="container">
          <p
            style={{
              textAlign: 'center',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--color-accent)',
              marginBottom: '0.65rem',
            }}
          >
            Explore
          </p>
          <h2
            style={{
              textAlign: 'center',
              margin: '0 0 3rem',
              fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
            }}
          >
            {content?.sections?.headings?.categories || 'Shop By Category'}
          </h2>

        {loading ? (
          <div className="cat-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 'var(--radius)' }} />
            ))}
          </div>
        ) : (
          <m.div
            className="cat-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            variants={gridVariants}
          >
            {categories.map((cat) => (
              <m.div key={cat._id} variants={cardVariants}>
                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="cat-card"
                >
                  <div className="cat-img-wrapper">
                    <img
                      src={cat.image?.url}
                      alt={cat.name}
                      className="cat-img"
                      loading="lazy"
                      decoding="async"
                      width="600"
                      height="750"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://placehold.co/600x800/e8e0d0/1B4332?text=${encodeURIComponent(cat.name)}`;
                      }}
                    />
                    <div className="cat-overlay" aria-hidden="true" />
                    <div className="cat-label">
                      <h3 className="cat-title">{cat.name}</h3>
                      <span className="cat-cta">Shop Now →</span>
                    </div>
                  </div>
                </Link>
              </m.div>
            ))}
          </m.div>
        )}
      </div>

      <style>{`
        .cat-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }
        @media (max-width: 1100px) {
          .cat-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 900px) {
          .cat-grid { grid-template-columns: repeat(2, 1fr); gap: 1rem; }
        }
        @media (max-width: 480px) {
          .cat-grid { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
          .cat-card { aspect-ratio: 3 / 4; }
        }
        .cat-card {
          position: relative;
          aspect-ratio: 4 / 5;
          overflow: hidden;
          border-radius: var(--radius);
          box-shadow: var(--shadow);
          display: block;
          text-decoration: none;
        }
        .cat-img-wrapper { width: 100%; height: 100%; position: relative; }
        .cat-img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.55s ease;
        }
        .cat-card:hover .cat-img { transform: scale(1.06); }
        .cat-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.25) 65%, rgba(0,0,0,0.05) 100%);
          transition: background 0.3s ease;
        }
        .cat-card:hover .cat-overlay {
          background: linear-gradient(to top, rgba(27,67,50,0.82) 0%, rgba(27,67,50,0.2) 55%);
        }
        .cat-label {
          position: absolute; bottom: 0; left: 0; right: 0;
          padding: 1.5rem; display: flex; flex-direction: column; gap: 0.25rem;
        }
        .cat-title {
          color: #fff; margin: 0;
          font-size: clamp(1.1rem, 2vw, 1.45rem);
          font-weight: 700; font-family: var(--font-heading); line-height: 1.2;
          text-shadow: 0 1px 6px rgba(0,0,0,0.5);
        }
        .cat-cta {
          color: var(--color-accent); font-size: 0.82rem; font-weight: 700;
          letter-spacing: 0.08em; opacity: 0; transform: translateY(6px);
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .cat-card:hover .cat-cta { opacity: 1; transform: translateY(0); }
        @media (max-width: 480px) {
          .cat-label { padding: 1rem; }
          .cat-cta { display: none; }
        }
      `}</style>
    </section>
  );
}
