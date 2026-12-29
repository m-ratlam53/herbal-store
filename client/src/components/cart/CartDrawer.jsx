import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart.js';
import CartItem from './CartItem.jsx';
import CouponInput from './CouponInput.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import BrandLogo from '../brand/BrandLogo.jsx';

const FOCUSABLE_SEL = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export default function CartDrawer({ open, onClose }) {
  const { items, dispatch, subtotal, totalItems } = useCart();
  const { settings } = useSettings();
  const freeShippingThreshold = settings.freeShippingThreshold;
  const standardShippingCharge = settings.standardShippingCharge;
  const navigate = useNavigate();
  const [discount, setDiscount] = useState(0);
  const [mobileSheet, setMobileSheet] = useState(false);
  const asideRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 600px)');
    const sync = () => setMobileSheet(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const trap = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const container = asideRef.current;
      if (!container) return;
      const focusable = Array.from(container.querySelectorAll(FOCUSABLE_SEL)).filter(
        (el) => el.offsetParent !== null
      );
      if (!focusable.length) { e.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };

    document.addEventListener('keydown', trap);
    requestAnimationFrame(() => {
      asideRef.current?.querySelector(FOCUSABLE_SEL)?.focus();
    });

    return () => {
      document.removeEventListener('keydown', trap);
      document.body.style.overflow = '';
      if (previousFocusRef.current?.focus) previousFocusRef.current.focus();
    };
  }, [open, onClose]);

  const remove = (item) => dispatch({ type: 'REMOVE_ITEM', payload: item });
  const qty = (item, q) => {
    if (q === 0) dispatch({ type: 'REMOVE_ITEM', payload: item });
    else dispatch({ type: 'UPDATE_QTY', payload: { ...item, qty: q } });
  };

  const delivery = items.length === 0 ? 0 : (subtotal >= freeShippingThreshold ? 0 : standardShippingCharge);
  const total = Math.max(0, subtotal - discount) + delivery;

  if (typeof document === 'undefined') return null;

  const asideMotion = mobileSheet
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } };

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9998,
              background: 'rgba(0,0,0,0.35)',
              backdropFilter: 'blur(8px)',
            }}
          />
          <m.aside
            ref={asideRef}
            {...asideMotion}
            transition={{ type: 'spring', damping: 35, stiffness: 300, mass: 0.9 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            style={{
              position: 'fixed',
              zIndex: 9999,
              ...(mobileSheet
                ? {
                    left: 0,
                    right: 0,
                    bottom: 0,
                    top: 'auto',
                    width: '100%',
                    maxHeight: '92vh',
                    borderRadius: '20px 20px 0 0',
                  }
                : {
                    top: 0,
                    right: 0,
                    width: 'min(420px, 100vw)',
                    height: '100vh',
                  }),
              display: 'flex',
              flexDirection: 'column',
              boxShadow: mobileSheet ? '0 -12px 40px rgba(0,0,0,0.18)' : '-12px 0 40px rgba(0,0,0,0.18)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                flex: 1,
                background: 'var(--color-primary)',
                color: '#fff',
                padding: '1.25rem',
                overflow: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                  <BrandLogo variant="light" height={48} asLink={false} />
                  <div>
                    <h2 style={{ margin: 0, color: '#fff' }}>Your Cart</h2>
                    <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>({totalItems} items)</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cart"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.15)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    border: '1px solid rgba(255,255,255,0.2)',
                    transition: 'background 0.2s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div style={{ marginTop: '1rem' }}>
                {items.length === 0 && <p style={{ opacity: 0.9 }}>Your cart is empty.</p>}
                {items.map((i) => (
                  <CartItem key={`${i._id}-${i.variant}`} item={i} onRemove={remove} onQty={qty} />
                ))}
              </div>
            </div>
            <div style={{ background: 'var(--color-bg)', padding: '1.25rem' }}>
              <CouponInput subtotal={subtotal} onApplied={(d) => setDiscount(d.discountAmount)} />
              <div style={{ marginTop: '1rem', fontSize: '0.95rem', color: 'var(--color-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Discount</span>
                  <span>{discount > 0 ? `-${formatCurrency(discount)}` : formatCurrency(0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Delivery</span>
                  <span>{delivery === 0 ? 'FREE' : formatCurrency(delivery)}</span>
                </div>
              </div>
              <div style={{ marginTop: '0.75rem', fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700 }}>
                {formatCurrency(total)}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1rem', padding: '0.95rem' }}
                onClick={() => {
                  onClose();
                  navigate('/checkout');
                }}
              >
                Proceed to Checkout →
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  width: '100%',
                  marginTop: '0.75rem',
                  background: 'transparent',
                  textDecoration: 'underline',
                  color: 'var(--muted)',
                }}
              >
                Continue Shopping
              </button>
            </div>
          </m.aside>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
