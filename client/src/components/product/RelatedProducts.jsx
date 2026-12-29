import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import ProductCard from './ProductCard.jsx';
import { SkeletonProductGrid } from '../ui/Skeleton.jsx';

export default function RelatedProducts({ slug }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api.get(`/api/products/${slug}/related`)
      .then(({ data }) => setItems(data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [slug]);

  if (!loading && items.length === 0) return null;

  return (
    <section className="section-pad" style={{ background: 'var(--color-bg)' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.5rem' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '0.4rem' }}>
              Curated for You
            </p>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
              You May Also Like
            </h2>
          </div>
          <Link to="/shop" style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-primary)', letterSpacing: '0.08em' }}>
            VIEW ALL →
          </Link>
        </div>

        {loading ? (
          <SkeletonProductGrid count={4} />
        ) : (
          <div className="product-grid">
            {items.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
