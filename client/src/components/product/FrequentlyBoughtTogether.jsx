import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { imgUrl } from '../../utils/imageUrl.js';

export default function FrequentlyBoughtTogether({ slug, currentProduct }) {
  const [companions, setCompanions] = useState([]);
  const { dispatch } = useCart();

  useEffect(() => {
    if (!slug) return;
    api
      .get(`/api/products/${slug}/frequently-bought-together`)
      .then(({ data }) => setCompanions(data || []))
      .catch(() => setCompanions([]));
  }, [slug]);

  if (!companions.length) return null;

  const getPrice = (p) => p.variants?.[0]?.price ?? p.price ?? 0;

  const totalPrice =
    getPrice(currentProduct) +
    companions.reduce((acc, p) => acc + getPrice(p), 0);

  const allProducts = [currentProduct, ...companions];

  const addAllToCart = () => {
    for (const p of companions) {
      dispatch({
        type: 'ADD_ITEM',
        payload: {
          _id:      p._id,
          name:     p.name,
          slug:     p.slug,
          image:    p.images?.[0]?.url,
          price:    getPrice(p),
          variant:  p.variants?.[0]?.weight || '',
          quantity: 1,
        },
      });
    }
    toast.success('Bundle added to cart');
  };

  const bundleName = `BUNDLE: ${allProducts.map((p) => p.name).join(' + ').toUpperCase()}`;
  const bundleDesc = `Add ${companions.map((p) => p.name).join(' & ')}`;

  const handleImgError = (e) => {
    e.target.onerror = null;
    e.target.src = 'https://placehold.co/72x72?text=P';
  };

  return (
    <section className="fbt-section">
      <div className="container">
        <div className="fbt-header">
          <h2 className="fbt-heading">Complete The Set</h2>
          <span className="fbt-badge">BUNDLE &amp; SAVE</span>
        </div>

        <div className="fbt-card">
          <div className="fbt-thumbs">
            {allProducts.map((p, i) => (
              <div key={p._id} className="fbt-thumb-group">
                {i > 0 && <span className="fbt-plus-sign">+</span>}
                <img
                  src={imgUrl(p.images?.[0]?.url, 80) || 'https://placehold.co/72x72?text=P'}
                  alt={p.name}
                  width={72}
                  height={72}
                  className="fbt-thumb-img"
                  onError={handleImgError}
                />
              </div>
            ))}
          </div>

          <div className="fbt-info">
            <div className="fbt-bundle-name">{bundleName}</div>
            <div className="fbt-bundle-desc">{bundleDesc}</div>
          </div>

          <div className="fbt-cta-group">
            <div className="fbt-price">{formatCurrency(totalPrice)}</div>
            <button type="button" className="btn btn-primary fbt-add-btn" onClick={addAllToCart}>
              Add Bundle
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .fbt-section { background: #fff; padding: 2.5rem 0; }
        .fbt-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }
        .fbt-heading {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(1.15rem, 2.5vw, 1.45rem);
          color: var(--color-primary);
        }
        .fbt-badge {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: var(--color-accent);
          padding: 0.3rem 0.75rem;
          border-radius: var(--radius-pill);
          border: 1.5px solid var(--color-accent);
          white-space: nowrap;
        }
        .fbt-card {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          background: var(--color-bg);
          border: 1px solid var(--border-light);
          border-radius: var(--radius);
          padding: 1.25rem 1.5rem;
        }
        .fbt-thumbs {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .fbt-thumb-group {
          display: flex;
          align-items: center;
        }
        .fbt-thumb-img {
          width: 72px;
          height: 72px;
          object-fit: cover;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-light);
          display: block;
        }
        .fbt-plus-sign {
          font-size: 1.1rem;
          color: var(--color-muted);
          margin: 0 0.5rem;
          font-weight: 300;
        }
        .fbt-info {
          flex: 1;
          min-width: 0;
        }
        .fbt-bundle-name {
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.07em;
          color: var(--color-text);
          margin-bottom: 0.35rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fbt-bundle-desc {
          font-size: 0.85rem;
          color: var(--color-muted);
          line-height: 1.4;
        }
        .fbt-cta-group {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.6rem;
          flex-shrink: 0;
        }
        .fbt-price {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .fbt-add-btn {
          padding: 0.7rem 1.5rem;
          font-size: 0.875rem;
          white-space: nowrap;
        }
        @media (max-width: 599px) {
          .fbt-card { flex-wrap: wrap; gap: 1rem; }
          .fbt-bundle-name { white-space: normal; }
          .fbt-cta-group { align-items: stretch; width: 100%; }
          .fbt-add-btn { width: 100%; text-align: center; }
        }
      `}</style>
    </section>
  );
}
