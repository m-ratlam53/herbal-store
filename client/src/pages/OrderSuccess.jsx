import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { getOrder } from '../services/orderService.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import Loader from '../components/ui/Loader.jsx';
import { trackPurchase } from '../services/analytics.js';

function CheckCircleIcon() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="var(--color-primary)" opacity="0.1" />
      <circle cx="12" cy="12" r="9" stroke="var(--color-primary)" strokeWidth="1.5" fill="none" />
      <polyline points="8 12 11 15 16 9" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    if (!id) return;
    getOrder(id)
      .then(({ data }) => setOrder(data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!order?._id) return;
    const key = `ga_purchase_tracked_${order._id}`;
    if (sessionStorage.getItem(key)) return;
    trackPurchase(order);
    sessionStorage.setItem(key, '1');
  }, [order]);

  if (loading) return <Loader />;

  const shortId = id ? `#${String(id).slice(-6).toUpperCase()}` : '';

  return (
    <>
      <Helmet>
        <title>Order Confirmed — HerbStore</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-pad">
        <div className="container" style={{ maxWidth: 640 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <CheckCircleIcon />
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2rem)', marginBottom: '0.5rem' }}>
              Order Confirmed!
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>
              Thank you for your order{shortId ? ` ${shortId}` : ''}. We've received your payment and will begin preparing your items.
            </p>
          </div>

          {order ? (
            <>
              <div style={{ background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border-light)', padding: '1.5rem', marginBottom: '1.25rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1.25rem', fontFamily: 'var(--font-body)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)' }}>
                  <PackageIcon /> Items Ordered
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {order.orderItems?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border-light)', flexShrink: 0 }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                        {item.variant && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{item.variant}</div>
                        )}
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Qty: {item.quantity}</div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', color: 'var(--color-primary)' }}>
                        {formatCurrency(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  {order.subtotal > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                      <span>Subtotal</span>
                      <span>{formatCurrency(order.subtotal)}</span>
                    </div>
                  )}
                  {order.discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2d7a2d', fontWeight: 600 }}>
                      <span>Discount</span>
                      <span>−{formatCurrency(order.discountAmount)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                    <span>Shipping</span>
                    <span style={{ color: order.deliveryCharge === 0 ? 'var(--color-primary)' : 'inherit', fontWeight: order.deliveryCharge === 0 ? 700 : 400 }}>
                      {order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', paddingTop: '0.5rem', borderTop: '2px solid var(--border-light)', marginTop: '0.25rem' }}>
                    <span>Total Paid</span>
                    <span style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-display)' }}>
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {order.shippingAddress && (
                <div style={{ background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border-light)', padding: '1.5rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem', fontFamily: 'var(--font-body)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)' }}>
                    <MapPinIcon /> Shipping To
                  </h2>
                  <address style={{ fontStyle: 'normal', fontSize: '0.92rem', lineHeight: 1.75, color: 'var(--color-text)' }}>
                    <strong>{order.shippingAddress.fullName}</strong><br />
                    {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}<br />
                    <span style={{ color: 'var(--color-text-muted)' }}>Phone: {order.shippingAddress.phone}</span>
                  </address>
                </div>
              )}

              <div style={{ background: 'rgba(27,67,50,0.04)', borderRadius: 'var(--radius)', border: '1px solid rgba(27,67,50,0.12)', padding: '1.25rem', marginBottom: '2rem', fontSize: '0.88rem', color: 'var(--color-text-muted)', lineHeight: 1.75 }}>
                <strong style={{ color: 'var(--color-primary)' }}>What happens next?</strong>
                <ol style={{ paddingLeft: '1.25rem', marginTop: '0.5rem' }}>
                  <li>You'll receive an order confirmation email shortly.</li>
                  <li>We'll send a shipping notification with tracking once dispatched.</li>
                  <li>Estimated delivery: <strong style={{ color: 'var(--color-text)' }}>3–5 business days</strong>.</li>
                </ol>
              </div>
            </>
          ) : (
            <div style={{ background: 'rgba(27,67,50,0.04)', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '2rem', fontSize: '0.9rem', color: 'var(--color-text-muted)', textAlign: 'center', lineHeight: 1.75 }}>
              Your order{shortId ? ` ${shortId}` : ''} has been confirmed. A confirmation email is on its way to your inbox.
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/account" className="btn btn-primary">
              Track My Order
            </Link>
            <Link to="/shop" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
