import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../product/ProductCard.jsx';
import { SkeletonProductCard } from '../ui/Skeleton.jsx';
import { getFeatured } from '../../services/productService.js';

export default function FeaturedProducts({ content }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeatured()
      .then(({ data }) => {
        const maxItems = content?.sections?.layout?.bestsellersMaxItems || 8;
        const sorted = data
          .sort((a, b) => (b.displayPriority || 0) - (a.displayPriority || 0))
          .slice(0, maxItems);
        setProducts(sorted);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const perRow = content?.sections?.layout?.bestsellersPerRow || 4;

  return (
    <section className="section-pad" data-testid="featured-products-section" style={{ background: '#fff' }}>
      <div className="container">
        <p
          style={{
            textAlign: 'center',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: 'var(--color-accent)',
            marginBottom: '0.65rem',
          }}
        >
          Handpicked for You
        </p>
        <h2
          style={{
            textAlign: 'center',
            margin: '0 0 0.75rem',
            fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
          }}
        >
          {content?.sections?.headings?.bestsellers || 'Our Bestsellers'}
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
          Herbal teas, powders and oils to start with.
        </p>

        {loading ? (
          <div className="bestsellers-grid">
            {[1, 2, 3, 4].map((n) => (
              <SkeletonProductCard key={n} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--color-muted)' }}>
            <p style={{ marginBottom: '1rem' }}>Products are on their way — check back soon!</p>
            <Link to="/shop" className="btn btn-outline">Browse All Products</Link>
          </div>
        ) : (
          <div className="bestsellers-grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/shop" className="btn btn-outline" style={{ padding: '0.95rem 2.5rem', fontWeight: 700 }}>
            View All Products
          </Link>
        </div>
      </div>

      <style>{`
        .bestsellers-grid {
          display: grid;
          grid-template-columns: repeat(${perRow}, 1fr);
          gap: 1.5rem;
        }
        @media (max-width: 1200px) {
          .bestsellers-grid { grid-template-columns: repeat(${Math.min(perRow, 3)}, 1fr); }
        }
        @media (max-width: 900px) {
          .bestsellers-grid { grid-template-columns: repeat(2, 1fr); gap: 1rem; }
        }
        @media (max-width: 768px) {
          .bestsellers-grid {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 1rem;
            margin: 0 -4vw;
            padding: 0 4vw 1rem;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .bestsellers-grid::-webkit-scrollbar { display: none; }
          .bestsellers-grid > * {
            flex: 0 0 72vw;
            max-width: 280px;
            scroll-snap-align: start;
          }
        }
        @media (max-width: 480px) {
          .bestsellers-grid > * {
            flex: 0 0 78vw;
          }
        }
      `}</style>
    </section>
  );
}
