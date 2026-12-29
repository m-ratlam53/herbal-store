import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import StarRating from '../ui/StarRating.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import QuantitySelector from '../ui/QuantitySelector.jsx';
import ShareButton from './ShareButton.jsx';
import WishlistButton from './WishlistButton.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { useCart } from '../../hooks/useCart.js';
import { useSettings } from '../../context/SettingsContext.jsx';

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function LeafBadgeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}
function ShieldBadgeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}
function TruckBadgeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="1" y="3" width="15" height="13" rx="1" />
      <path d="M16 8h4l3 5v3h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

const TRUST_BADGES = [
  { Icon: LockIcon, label: 'Secure Checkout' },
  { Icon: LeafBadgeIcon, label: '100% Natural' },
  { Icon: ShieldBadgeIcon, label: 'Quality Assured' },
  { Icon: TruckBadgeIcon, label: 'Fast Shipping' },
];

export default function ProductInfo({ product, variantIdx: extVariantIdx, setVariantIdx: extSetVariantIdx, qty: extQty, setQty: extSetQty, ctaRef }) {
  const { dispatch } = useCart();
  const { settings } = useSettings();
  const waNumber = settings.whatsappNumber;
  const navigate = useNavigate();
  const [localVariantIdx, setLocalVariantIdx] = useState(0);
  const [localQty, setLocalQty] = useState(1);
  const variantIdx = extVariantIdx ?? localVariantIdx;
  const setVariantIdx = extSetVariantIdx ?? setLocalVariantIdx;
  const qty = extQty ?? localQty;
  const setQty = extSetQty ?? setLocalQty;

  const variants = product.variants?.length
    ? product.variants
    : [{ weight: 'Standard', price: product.price, stock: product.stock }];
  const v = variants[variantIdx];
  const price = v.price ?? product.price;
  const mrp = product.mrp;
  const save = mrp > price ? mrp - price : 0;
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const inStock = (v.stock ?? 99) > 0;

  const buildCartPayload = () => ({
    _id: product._id,
    name: product.name,
    slug: product.slug,
    image: product.images?.[0]?.url,
    price,
    variant: product.variants?.length ? v.weight : '',
    qty,
  });

  const addToCart = () => {
    dispatch({ type: 'ADD_ITEM', payload: buildCartPayload() });
    toast.success('Added to cart');
  };

  const buyNow = () => {
    dispatch({ type: 'ADD_ITEM', payload: buildCartPayload() });
    navigate('/checkout');
  };

  const waText = `Hi, I want to order ${product.name} (${v.weight}) — Qty: ${qty}`;
  const wa = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <h1
          style={{
            fontSize: 'clamp(1.6rem, 3vw, 2.25rem)',
            margin: 0,
            color: 'var(--color-text)',
            lineHeight: 1.2,
            fontFamily: 'var(--font-display)',
          }}
        >
          {product.name}
        </h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
          <WishlistButton product={product} />
          <ShareButton product={product} />
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        {product.numReviews > 0 ? (
          <StarRating value={product.ratings} count={product.numReviews} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--color-primary)',
              background: 'rgba(27,67,50,0.07)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-pill)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}>
              New
            </span>
            <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
              Be the first to review
            </span>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          margin: '0 0 1.25rem',
          flexWrap: 'wrap',
          padding: '0.85rem 1rem',
          background: 'rgba(27,67,50,0.04)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid rgba(27,67,50,0.08)',
        }}
      >
        <span style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', fontWeight: 800, color: 'var(--color-primary)', fontFamily: 'var(--font-display)' }}>
          {formatCurrency(price)}
        </span>
        {mrp > price && (
          <span className="text-muted" style={{ textDecoration: 'line-through', fontSize: '1.1rem' }}>
            {formatCurrency(mrp)}
          </span>
        )}
        {save > 0 && (
          <Badge tone="green">
            {discountPct}% OFF · Save {formatCurrency(save)}
          </Badge>
        )}
      </div>

      {variants.length > 0 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <div
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.1em',
              marginBottom: '0.65rem',
              fontWeight: 700,
              color: 'var(--color-muted)',
              textTransform: 'uppercase',
            }}
          >
            Weight / Variant
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }} role="radiogroup" aria-label="Select variant">
            {variants.map((opt, i) => (
              <button
                key={opt.weight}
                type="button"
                role="radio"
                aria-checked={variantIdx === i}
                onClick={() => { setVariantIdx(i); setQty(1); }}
                style={{
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.55rem 1.2rem',
                  background: variantIdx === i ? 'var(--color-primary)' : '#fff',
                  color: variantIdx === i ? '#fff' : 'var(--color-text)',
                  border: `2px solid ${variantIdx === i ? 'var(--color-primary)' : 'var(--color-beige)'}`,
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  minHeight: 44,
                  minWidth: 64,
                }}
              >
                {opt.weight}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '1.25rem', fontSize: '0.88rem', fontWeight: 600 }}>
        {inStock ? (
          <span style={{ color: '#2d7a2d', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            In Stock — Ready to ship
          </span>
        ) : (
          <span style={{ color: '#c0392b', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Out of Stock
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Qty
        </span>
        <QuantitySelector value={qty} onChange={setQty} max={v.stock || 99} />
      </div>

      <style>{`
        .product-cta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        @media (max-width: 360px) { .product-cta-grid { grid-template-columns: 1fr; } }
      `}</style>
      <div ref={ctaRef} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
        <div className="product-cta-grid">
          <Button
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.95rem', fontWeight: 700, letterSpacing: '0.04em', fontSize: '0.9rem', minHeight: 52 }}
            onClick={buyNow}
            disabled={!inStock}
          >
            Buy Now
          </Button>
          <Button
            variant="outline"
            data-testid="add-to-cart-primary"
            style={{ width: '100%', padding: '0.95rem', fontWeight: 700, letterSpacing: '0.04em', fontSize: '0.9rem', minHeight: 52 }}
            onClick={addToCart}
            disabled={!inStock}
          >
            Add to Cart
          </Button>
        </div>

        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="btn btn-whatsapp"
          style={{ width: '100%', borderRadius: 'var(--radius-pill)', fontSize: '0.9rem', minHeight: 48 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Order on WhatsApp
        </a>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.5rem',
          marginBottom: '1.25rem',
        }}
      >
        {TRUST_BADGES.map((b) => (
          <div
            key={b.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 0.85rem',
              background: '#f9f9f6',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--color-text)',
            }}
          >
            <span style={{ color: 'var(--color-primary)', display: 'flex' }}><b.Icon /></span>
            <span>{b.label}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-sm)',
          background: '#f0f7f4',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          border: '1px solid rgba(27,67,50,0.1)',
          color: 'var(--color-primary)',
          fontWeight: 500,
        }}
      >
        <span style={{ color: 'var(--color-primary)', display: 'flex', flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="1" y="3" width="15" height="13" rx="1" />
            <path d="M16 8h4l3 5v3h-7V8z" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        </span>
        <span>Free shipping on orders above ₹{settings.freeShippingThreshold}. Dispatched within 1–2 business days.</span>
      </div>
    </div>
  );
}
