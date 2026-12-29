import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import toast from 'react-hot-toast';
import { useCart } from '../../hooks/useCart.js';
import { useWishlist } from '../../hooks/useWishlist.js';
import StarRating from '../ui/StarRating.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { imgUrl, imgSrcSet } from '../../utils/imageUrl.js';

function HeartIcon({ filled }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? '#c0392b' : 'none'} stroke={filled ? '#c0392b' : 'var(--color-primary)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

const NEW_WINDOW_MS = 1000 * 60 * 60 * 24 * 21;

function CartPlusIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      <line x1="17" y1="3" x2="17" y2="9" />
      <line x1="14" y1="6" x2="20" y2="6" />
    </svg>
  );
}

const PLACEHOLDER = 'https://placehold.co/600x600/e8e0d0/1B4332?text=Product';

export default function ProductCard({ product }) {
  const { dispatch } = useCart();
  const { has, toggle } = useWishlist();

  const rawImg = product.images?.[0]?.url;
  const img = imgUrl(rawImg, 400) || PLACEHOLDER;
  const webpSrcSet = imgSrcSet(rawImg, [300, 400, 600, 800]);
  const price = product.variants?.[0]?.price ?? product.price;
  const mrp = product.mrp || price;
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const isWished = has(product._id);
  const isNew = product.createdAt && (Date.now() - new Date(product.createdAt).getTime()) < NEW_WINDOW_MS;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        image: img,
        price,
        variant: product.variants?.[0]?.weight || '',
        qty: 1,
      },
    });
    toast.success(`${product.name} added to cart`);
  };

  const toggleWish = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product._id);
    toast.success(isWished ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const ratingLabel = product.numReviews > 0
    ? ` — ${Number(product.ratings ?? 0).toFixed(1)} stars, ${product.numReviews} reviews`
    : '';

  return (
    <m.article
      className="product-card"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      whileHover={{ y: -5, transition: { duration: 0.22, ease: 'easeOut' } }}
    >
      <Link
        to={`/product/${product.slug}`}
        aria-label={`View ${product.name} — ${formatCurrency(price)}${ratingLabel}`}
        className="product-card-inner"
      >
        <div className="product-image-container">
          <picture>
            {webpSrcSet && (
              <source
                type="image/webp"
                srcSet={webpSrcSet}
                sizes="(max-width: 360px) 160px, (max-width: 768px) 50vw, 280px"
              />
            )}
            <img
              src={img}
              alt={product.name}
              className="product-image"
              loading="lazy"
              decoding="async"
              width="400"
              height="400"
              onError={(e) => { e.target.onerror = null; e.target.src = PLACEHOLDER; }}
            />
          </picture>
          {discount > 0 && (
            <div className="discount-badge" aria-hidden="true">
              {discount}% OFF
            </div>
          )}
        </div>

        <div className="product-info">
          <h2 className="product-name">{product.name}</h2>
          <div className="product-rating" aria-hidden="true">
            {product.numReviews > 0 ? (
              <>
                <StarRating value={product.ratings} size={13} />
                <span className="review-count">({product.numReviews})</span>
              </>
            ) : isNew ? (
              <span className="new-label">New</span>
            ) : (
              <span className="review-count">No reviews yet</span>
            )}
          </div>
          <div className="product-pricing">
            <span className="sale-price">{formatCurrency(price)}</span>
            {mrp > price && (
              <span className="original-price" aria-hidden="true"
                aria-label={`Original price ${formatCurrency(mrp)}`}>
                {formatCurrency(mrp)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="card-btn-layer">
        <button
          type="button"
          onClick={toggleWish}
          className={`wishlist-btn${isWished ? ' active' : ''}`}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isWished}
        >
          <HeartIcon filled={isWished} />
        </button>
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        className="btn btn-primary add-to-cart-btn"
        aria-label={`Add to cart — ${product.name}`}
      >
        <CartPlusIcon />
        Add to Cart
      </button>

      <style>{`
        .product-card {
          background: #fff;
          border-radius: var(--radius);
          overflow: hidden;
          border: 1px solid var(--border-light);
          transition: box-shadow 0.35s ease, border-color 0.35s ease;
          position: relative;
        }
        .product-card:hover {
          box-shadow: var(--shadow-hover);
          border-color: var(--color-beige);
        }
        .product-card-inner {
          display: block;
          text-decoration: none;
          color: inherit;
        }
        .product-image-container {
          position: relative;
          aspect-ratio: 1 / 1;
          overflow: hidden;
          background: var(--color-bg);
        }
        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .product-card:hover .product-image {
          transform: scale(1.05);
        }
        .discount-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: var(--color-accent);
          color: #1B4332;
          padding: 3px 9px;
          border-radius: var(--radius-xs);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          z-index: 2;
          pointer-events: none;
        }
        .card-btn-layer {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          aspect-ratio: 1 / 1;
          overflow: hidden;
          pointer-events: none;
        }
        .card-btn-layer > button {
          pointer-events: auto;
        }
        .wishlist-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.95);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-muted);
          box-shadow: 0 2px 8px rgba(0,0,0,0.10);
          z-index: 2;
          transition: all 0.22s ease;
          cursor: pointer;
          border: none;
        }
        .wishlist-btn:hover {
          transform: scale(1.12);
          background: #fff;
        }
        .add-to-cart-btn {
          width: calc(100% - 2.2rem);
          margin: 0 1.1rem 1.1rem;
          padding: 10px 12px;
          font-size: 11.5px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .product-info {
          padding: 1.1rem 1.1rem 1.25rem;
        }
        .product-name {
          margin: 0 0 0.45rem;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--color-text);
          font-family: var(--font-body);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          line-height: 1.45;
          min-height: 2.55em;
          letter-spacing: -0.01em;
        }
        .product-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 0.65rem;
          min-height: 18px;
        }
        .review-count {
          font-size: 11px;
          color: var(--color-muted);
        }
        .new-label {
          font-size: 10.5px;
          font-weight: 700;
          color: var(--color-primary);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          opacity: 0.7;
        }
        .product-pricing {
          display: flex;
          align-items: baseline;
          gap: 8px;
          flex-wrap: wrap;
        }
        .sale-price {
          font-weight: 700;
          color: var(--color-primary);
          font-size: 1.05rem;
          font-family: var(--font-heading);
        }
        .original-price {
          color: var(--color-muted);
          text-decoration: line-through;
          font-size: 0.82rem;
        }
        @media (max-width: 360px) {
          .product-info { padding: 0.75rem; }
          .product-name { font-size: 0.82rem; }
          .sale-price { font-size: 0.95rem; }
          .add-to-cart-btn { width: calc(100% - 1.5rem); margin: 0 0.75rem 0.75rem; }
        }
      `}</style>
    </m.article>
  );
}
