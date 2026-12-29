import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useCart } from '../hooks/useCart.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import QuantitySelector from '../components/ui/QuantitySelector.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import { getFeatured } from '../services/productService.js';
import { useSettings } from '../context/SettingsContext.jsx';

function LockIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function ReturnIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>;
}
function TruckIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
}
function CheckCircleIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>;
}
function CartLockIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}

const TRUST = [
  { Icon: LockIcon, label: 'Secure Payment', sub: '256-bit SSL encryption on all transactions' },
  { Icon: ReturnIcon, label: 'Easy Returns', sub: '7-day hassle-free return policy' },
  { Icon: TruckIcon, label: 'Fast Delivery', sub: 'Ships within 1–2 business days' },
];

export default function Cart() {
  const { items, dispatch, subtotal, totalItems } = useCart();
  const { settings } = useSettings();
  const freeShippingThreshold = settings.freeShippingThreshold;
  const standardShippingCharge = settings.standardShippingCharge;
  const [related, setRelated] = useState([]);

  useEffect(() => {
    getFeatured()
      .then(({ data }) => {
        const itemIds = new Set(items.map((i) => i._id));
        setRelated(data.filter((p) => !itemIds.has(p._id)).slice(0, 4));
      })
      .catch(() => {});
  }, [items]);

  const shipping = subtotal >= freeShippingThreshold ? 0 : standardShippingCharge;
  const total = subtotal + shipping;
  const remainingForFreeShip = Math.max(0, freeShippingThreshold - subtotal);
  const freeShipProgress = freeShippingThreshold ? Math.min(100, (subtotal / freeShippingThreshold) * 100) : 100;

  return (
    <>
      <Helmet>
        <title>Your Cart — HerbStore</title>
        <meta name="description" content="Review your cart and proceed to secure checkout." />
      </Helmet>

      <section className="section-pad">
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}>
            Your Basket
          </h1>
          {items.length > 0 && (
            <p style={{ color: 'var(--color-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
              {totalItems} item{totalItems !== 1 ? 's' : ''} in your cart
            </p>
          )}

          {items.length === 0 ? (
            <div>
              <div style={{ textAlign: 'center', padding: '4rem 1rem 3rem' }}>
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  style={{ margin: '0 auto 2rem', display: 'block' }}
                >
                  <rect x="18" y="52" width="84" height="52" rx="10" fill="#E8E0D0" />
                  <rect x="18" y="52" width="84" height="52" rx="10" stroke="#1B4332" strokeWidth="2.5" fill="none" />
                  <line x1="39" y1="52" x2="39" y2="104" stroke="#C8B89A" strokeWidth="1.5" />
                  <line x1="60" y1="52" x2="60" y2="104" stroke="#C8B89A" strokeWidth="1.5" />
                  <line x1="81" y1="52" x2="81" y2="104" stroke="#C8B89A" strokeWidth="1.5" />
                  <line x1="18" y1="70" x2="102" y2="70" stroke="#C8B89A" strokeWidth="1.5" />
                  <line x1="18" y1="87" x2="102" y2="87" stroke="#C8B89A" strokeWidth="1.5" />
                  <path d="M38 52 C38 26 82 26 82 52" stroke="#1B4332" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  <path d="M50 44 C50 36 58 34 62 44 C58 47 50 47 50 44Z" fill="#1B4332" opacity="0.35" />
                  <path d="M65 40 C65 32 73 30 77 40 C73 43 65 43 65 40Z" fill="#D4A853" opacity="0.45" />
                  <line x1="56" y1="44" x2="56" y2="52" stroke="#1B4332" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
                  <line x1="71" y1="40" x2="71" y2="52" stroke="#D4A853" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                </svg>

                <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: 'var(--color-primary)', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                  Your basket is empty
                </h2>
                <p style={{ color: 'var(--color-muted)', maxWidth: 380, margin: '0 auto 2rem', lineHeight: 1.65 }}>
                  Fill it with something beautiful — our premium herbal teas, wellness powders, and natural skincare are waiting for you.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link to="/shop" className="btn btn-primary" style={{ padding: '0.95rem 2.25rem', fontSize: '1rem' }}>
                    Shop Now →
                  </Link>
                  <Link to="/shop?category=herbal-teas" className="btn btn-outline">
                    Browse Teas
                  </Link>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid var(--border-light)' }}>
                  {[
                    { label: `Free shipping ₹${freeShippingThreshold}+` },
                    { label: '7-day returns' },
                    { label: '100% natural' },
                  ].map((t) => (
                    <span key={t.label} style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CheckCircleIcon />
                      {t.label}
                    </span>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <div style={{ marginTop: '1rem', paddingTop: '3rem', borderTop: '1px solid var(--border-light)' }}>
                  <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '0.5rem', textAlign: 'center' }}>
                    Start Here
                  </p>
                  <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0, marginBottom: '2rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)', textAlign: 'center' }}>
                    Our Bestsellers
                  </h2>
                  <div className="product-grid">
                    {related.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items-col">
                {remainingForFreeShip > 0 ? (
                  <div className="free-ship-bar">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                      <span style={{ fontWeight: 600 }}>
                        Add {formatCurrency(remainingForFreeShip)} more for <span style={{ color: 'var(--color-primary)' }}>FREE shipping!</span>
                      </span>
                      <span style={{ color: 'var(--color-muted)' }}>{Math.round(freeShipProgress)}%</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--color-beige-light)', borderRadius: 3 }}>
                      <div style={{ height: '100%', width: `${freeShipProgress}%`, background: 'var(--color-primary)', borderRadius: 3, transition: 'width 0.4s ease' }} />
                    </div>
                  </div>
                ) : (
                  <div className="free-ship-bar" style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <CheckCircleIcon />
                    You have FREE shipping!
                  </div>
                )}

                {items.map((item) => (
                  <div key={`${item._id}-${item.variant}`} className="cart-item card-surface">
                    <Link to={`/product/${item.slug}`} style={{ display: 'block', flexShrink: 0 }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-item-img"
                        loading="lazy"
                        onError={(e) => { e.target.src = 'https://placehold.co/120x120?text=Product'; }}
                      />
                    </Link>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link
                        to={`/product/${item.slug}`}
                        style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text)', display: 'block', marginBottom: '0.25rem', lineHeight: 1.3 }}
                      >
                        {item.name}
                      </Link>
                      {item.variant && (
                        <div style={{ fontSize: '0.83rem', color: 'var(--color-muted)', marginBottom: '0.75rem' }}>
                          {item.variant}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <QuantitySelector
                          value={item.quantity}
                          label={item.name}
                          onChange={(q) => dispatch({ type: 'UPDATE_QTY', payload: { ...item, qty: q } })}
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${item.name} from cart`}
                          style={{ background: 'transparent', color: '#c0392b', fontSize: '0.83rem', fontWeight: 600, padding: 0, textDecoration: 'underline', cursor: 'pointer' }}
                          onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item })}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-primary)', whiteSpace: 'nowrap', alignSelf: 'flex-start' }}>
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary-col">
                <div className="card-surface" style={{ padding: '1.75rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0, marginBottom: '1.25rem', fontSize: '1.25rem' }}>
                    Order Summary
                  </h2>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem', fontSize: '0.95rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--color-muted)' }}>Subtotal</span>
                      <span style={{ fontWeight: 600 }}>{formatCurrency(subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--color-muted)' }}>Shipping</span>
                      <span style={{ fontWeight: 700, color: shipping === 0 ? 'var(--color-primary)' : 'var(--color-text)' }}>
                        {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                      </span>
                    </div>
                    {remainingForFreeShip > 0 && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', fontStyle: 'italic' }}>
                        Free shipping on orders above {formatCurrency(freeShippingThreshold)}
                      </div>
                    )}
                  </div>

                  <div style={{
                    borderTop: '2px solid var(--border-light)',
                    paddingTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.5rem',
                  }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-muted)' }}>
                      Total
                    </span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.85rem', color: 'var(--color-primary)' }}>
                      {formatCurrency(total)}
                    </span>
                  </div>

                  <Link
                    to="/checkout"
                    className="btn btn-primary"
                    style={{ width: '100%', display: 'flex', padding: '1rem', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, letterSpacing: '0.05em', gap: '0.5rem' }}
                  >
                    <CartLockIcon />
                    Secure Checkout
                  </Link>

                  <Link
                    to="/shop"
                    style={{ display: 'block', textAlign: 'center', marginTop: '0.85rem', color: 'var(--color-muted)', fontSize: '0.88rem', textDecoration: 'underline' }}
                  >
                    Continue Shopping
                  </Link>
                </div>

                <div className="card-surface" style={{ padding: '1.25rem' }}>
                  {TRUST.map((t, idx) => (
                    <div
                      key={t.label}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.85rem 0',
                        borderBottom: idx < TRUST.length - 1 ? '1px solid var(--border-light)' : 'none',
                      }}
                    >
                      <span style={{ color: 'var(--color-primary)', flexShrink: 0, display: 'flex' }}><t.Icon /></span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--color-text)' }}>{t.label}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>{t.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginBottom: '0.5rem' }}>Accepted Payment Methods</p>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {['UPI', 'Visa', 'Mastercard', 'RuPay', 'COD'].map((m) => (
                      <span
                        key={m}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 4,
                          border: '1px solid var(--border-light)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'var(--color-muted)',
                          background: '#fff',
                        }}
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div style={{ marginTop: '4rem' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--color-accent)', marginBottom: '0.5rem' }}>
                Handpicked for You
              </p>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0, marginBottom: '1.75rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                You May Also Like
              </h2>
              <div className="product-grid">
                {related.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <style>{`
        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 2rem;
          align-items: start;
        }
        .cart-items-col {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .free-ship-bar {
          background: #f0f7f4;
          border: 1px solid rgba(27,67,50,0.12);
          border-radius: var(--radius-sm);
          padding: 0.9rem 1rem;
        }
        .cart-item {
          padding: 1.25rem;
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }
        .cart-item-img {
          width: 96px;
          height: 96px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          flex-shrink: 0;
        }
        .cart-summary-col {
          position: sticky;
          top: 100px;
        }
        @media (max-width: 900px) {
          .cart-layout {
            grid-template-columns: 1fr;
          }
          .cart-summary-col {
            position: static;
          }
        }
        @media (max-width: 480px) {
          .cart-item-img {
            width: 72px;
            height: 72px;
          }
          .cart-item {
            padding: 1rem;
            gap: 0.75rem;
          }
        }
      `}</style>
    </>
  );
}
