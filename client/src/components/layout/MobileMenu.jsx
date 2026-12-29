import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import BrandLogo from '../brand/BrandLogo.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function MobileMenu({ onOpenCart, categories = [] }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setShopOpen(false);
  };

  const staticLinks = [
    ['ABOUT', '/about'],
    ['BLOG', '/blog'],
    ['CONTACT', '/contact'],
  ];

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        style={{ background: 'transparent', padding: '0.4rem', color: 'var(--color-text)' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {open && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 9000,
              }}
            />
            <m.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                width: '80%',
                maxWidth: '320px',
                zIndex: 9500,
                background: 'var(--color-bg)',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <BrandLogo
                  variant="dark"
                  height={36}
                  clampMin={false}
                  style={{ width: '110px', objectFit: 'contain', objectPosition: 'left center' }}
                  onClick={close}
                />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={close}
                  style={{ fontSize: '2rem', background: 'transparent', lineHeight: 1, color: 'var(--color-text)' }}
                >
                  &times;
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                <div style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <button
                    type="button"
                    aria-expanded={shopOpen}
                    aria-controls="mobile-shop-links"
                    onClick={() => setShopOpen((s) => !s)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      color: 'var(--color-text)',
                      padding: '0.75rem 0',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      minHeight: 44,
                    }}
                  >
                    SHOP
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      aria-hidden="true"
                      style={{ transition: 'transform 0.2s ease', transform: shopOpen ? 'rotate(180deg)' : 'rotate(0)' }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  <AnimatePresence>
                    {shopOpen && (
                      <m.div
                        id="mobile-shop-links"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0', paddingBottom: '0.75rem' }}>
                          <NavLink
                            to="/shop"
                            onClick={close}
                            className={({ isActive }) => `mobile-shop-link${isActive ? ' active' : ''}`}
                            style={{ paddingLeft: '1rem', fontWeight: 700 }}
                          >
                            All Products
                          </NavLink>
                          {categories.map((cat) => (
                            <NavLink
                              key={cat._id || cat.slug}
                              to={`/shop?category=${cat.slug}`}
                              onClick={close}
                              className={({ isActive }) => `mobile-shop-link${isActive ? ' active' : ''}`}
                              style={{ paddingLeft: '1rem' }}
                            >
                              {cat.name}
                            </NavLink>
                          ))}
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>

                {staticLinks.map(([label, to]) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={close}
                    className={({ isActive }) => `nav-link-mobile${isActive ? ' active' : ''}`}
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      color: 'var(--color-text)',
                      padding: '0.75rem 0',
                      borderBottom: '1px solid var(--border-light)',
                      minHeight: 44,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {label}
                  </NavLink>
                ))}
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    close();
                    onOpenCart?.();
                  }}
                  style={{ width: '100%' }}
                >
                  VIEW CART
                </button>
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/account'}
                  onClick={close}
                  style={{
                    textAlign: 'center',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                    fontSize: '0.9rem',
                    letterSpacing: '0.05em',
                  }}
                >
                  {user?.role === 'admin' ? 'ADMIN DASHBOARD' : 'MY ACCOUNT'}
                </Link>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}

      <style>{`
        .nav-link-mobile.active {
          color: var(--color-accent) !important;
        }
        .mobile-shop-link {
          display: block;
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--color-muted);
          padding: 0.55rem 0 0.55rem 1rem;
          text-decoration: none;
          min-height: 44px;
          display: flex;
          align-items: center;
          transition: color 0.15s;
        }
        .mobile-shop-link:hover,
        .mobile-shop-link.active {
          color: var(--color-accent);
        }
      `}</style>
    </>
  );
}
