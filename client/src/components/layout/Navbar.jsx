import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import api from '../../services/api.js';
import { useCart } from '../../hooks/useCart.js';
import { useAuth } from '../../hooks/useAuth.js';
import MobileMenu from './MobileMenu.jsx';
import BrandLogo from '../brand/BrandLogo.jsx';
import { getSearchSettings, resolveSearch } from '../../services/searchService.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

const FALLBACK_CATEGORIES = [
  { _id: 'f1', name: 'Herbal Teas', slug: 'herbal-teas' },
  { _id: 'f2', name: 'Wellness Powders', slug: 'powders' },
  { _id: 'f3', name: 'Skincare', slug: 'skincare' },
  { _id: 'f4', name: 'Hair Care', slug: 'hair-care' },
  { _id: 'f5', name: 'Supplements', slug: 'supplements' },
];

const STATIC_SECTIONS = {
  FEATURED: [
    { name: 'Best Sellers', slug: 'best-sellers' },
    { name: 'New Arrivals', slug: 'new-arrivals' },
    { name: 'Gift Sets', slug: 'gift-sets' },
  ],
  'QUICK LINKS': [
    { name: 'All Products', slug: '' },
    { name: 'About Us', href: '/about' },
    { name: 'Blog & Tips', href: '/blog' },
  ],
};

function SproutIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function TrendingIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function Navbar({ onOpenCart }) {
  const { totalItems } = useCart();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [liveProducts, setLiveProducts] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setLiveProducts([]);
      setLiveLoading(false);
      return;
    }
    setLiveLoading(true);
    const timer = setTimeout(() => {
      resolveSearch(term)
        .then(({ data }) => setLiveProducts(data?.redirect ? [] : (data?.products || []).slice(0, 6)))
        .catch(() => setLiveProducts([]))
        .finally(() => setLiveLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    api.get('/api/categories')
      .then(({ data }) => {
        const active = data.filter(c => c.isActive && c.productCount !== 0);
        if (active.length > 0) setCategories(active);
      })
      .catch(() => {});

    getSearchSettings()
      .then(({ data }) => {
        if (data?.trendingSearches?.length > 0) {
          setTrendingSearches([...data.trendingSearches].sort((a, b) => a.order - b.order).map((s) => s.term));
        }
        if (data?.popularSearches?.length > 0) {
          setPopularSearches([...data.popularSearches].sort((a, b) => a.order - b.order).map((s) => s.term));
        }
      })
      .catch(() => {});
  }, []);
  const searchInputRef = useRef(null);
  const searchOverlayRef = useRef(null);
  const megaTriggerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMegaMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && searchOpen && searchOverlayRef.current) {
        const focusable = Array.from(
          searchOverlayRef.current.querySelectorAll(
            'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => searchInputRef.current?.focus());
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [searchOpen]);

  const goToSearch = async (term) => {
    try {
      const { data } = await resolveSearch(term);
      if (data?.redirect) {
        navigate(data.redirect);
        return;
      }
    } catch {
    }
    navigate(`/shop?keyword=${encodeURIComponent(term)}`);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    goToSearch(term);
    setSearchOpen(false);
    setQ('');
  };

  const openSearch = (term) => {
    goToSearch(term);
    setSearchOpen(false);
    setQ('');
  };

  return (
    <header
      className={`site-navbar${scrolled ? ' scrolled' : ''}`}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky)',
        background: scrolled ? 'rgba(250,250,247,0.96)' : 'var(--color-bg)',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? 'none' : '1px solid var(--border-light)',
        boxShadow: scrolled ? '0 1px 24px rgba(0,0,0,0.08)' : 'none',
        transition: 'height 0.3s ease, box-shadow 0.3s ease, background 0.3s ease',
        height: scrolled ? '68px' : '92px',
        display: 'flex',
        alignItems: 'center',
        overflow: 'visible',
      }}
    >
      <div
        className="container"
        style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', height: '100%' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 1, minWidth: 0 }}>
          <BrandLogo
            height={scrolled ? 40 : 53}
            clampMin={false}
            linkClassName="navbar-logo-link"
            style={{
              width: scrolled ? '122px' : '162px',
              objectFit: 'contain',
              objectPosition: 'left center',
            }}
          />
        </div>

        <nav
          className="nav-desktop"
          aria-label="Main navigation"
          style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: '2rem' }}
        >
          <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setMegaMenuOpen(true)}
            onMouseLeave={() => setMegaMenuOpen(false)}
            onFocusCapture={() => setMegaMenuOpen(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMegaMenuOpen(false);
            }}
          >
            <NavLink
              to="/shop"
              ref={megaTriggerRef}
              aria-haspopup="true"
              aria-expanded={megaMenuOpen}
              aria-controls={megaMenuOpen ? 'mega-menu-shop' : undefined}
              className={({ isActive }) => `nav-link-animated${isActive ? ' active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '8px 0' }}
            >
              SHOP
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
                style={{ transition: 'transform 0.2s ease', transform: megaMenuOpen ? 'rotate(180deg)' : 'rotate(0)' }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </NavLink>

            <AnimatePresence>
              {megaMenuOpen && (
                <m.div
                  id="mega-menu-shop"
                  role="region"
                  aria-label="Shop categories"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 580,
                    background: '#fff',
                    boxShadow: 'var(--shadow-lg)',
                    borderRadius: 'var(--radius)',
                    padding: '1.75rem 2rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1.75rem',
                    zIndex: 'var(--z-dropdown)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--color-muted)', marginBottom: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      BY CATEGORY
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {categories.map((cat) => (
                        <Link
                          key={cat._id || cat.slug}
                          to={`/shop?category=${cat.slug}`}
                          onClick={() => setMegaMenuOpen(false)}
                          style={{ fontSize: '0.88rem', color: 'var(--color-text)', transition: 'color 0.15s', fontWeight: 500 }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-accent)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text)'; }}
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {Object.entries(STATIC_SECTIONS).map(([title, items]) => (
                    <div key={title}>
                      <p style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--color-muted)', marginBottom: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        {title}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        {items.map((item) => (
                          <Link
                            key={item.slug ?? item.href}
                            to={item.href ?? (item.slug ? `/shop?category=${item.slug}` : '/shop')}
                            onClick={() => setMegaMenuOpen(false)}
                            style={{ fontSize: '0.88rem', color: 'var(--color-text)', transition: 'color 0.15s', fontWeight: 500 }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-accent)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text)'; }}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {[
            ['/about', 'ABOUT'],
            ['/blog', 'BLOG'],
            ['/contact', 'CONTACT'],
          ].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link-animated${isActive ? ' active' : ''}`}
              style={{ padding: '8px 0' }}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            data-testid="nav-search-trigger"
            aria-label="Open search"
            onClick={() => setSearchOpen(true)}
            style={{ padding: '0.55rem', color: 'var(--color-text)', borderRadius: 'var(--radius-sm)', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
              <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>

          <Link
            to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
            data-testid="nav-account-link"
            aria-label={user ? `Account: ${user.name || user.email}` : 'Sign in'}
            style={{ padding: '0.55rem', color: 'var(--color-text)', borderRadius: 'var(--radius-sm)', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.75" />
              <path d="M6 19c1.2-3 4-4.5 6-4.5s4.8 1.5 6 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </Link>

          <button
            type="button"
            data-testid="nav-cart-trigger"
            aria-label={`Cart — ${totalItems} item${totalItems !== 1 ? 's' : ''}`}
            onClick={onOpenCart}
            style={{ position: 'relative', padding: '0.55rem', color: 'var(--color-text)', borderRadius: 'var(--radius-sm)', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 7h15l-1.5 9h-12L6 7z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
              <path d="M9 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.75" />
            </svg>
            {totalItems > 0 && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  background: 'var(--color-primary)',
                  color: '#fff',
                  fontSize: '10px',
                  fontWeight: 700,
                  minWidth: 18,
                  height: 18,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </button>

          <div className="mobile-only">
            <MobileMenu onOpenCart={onOpenCart} categories={categories} />
          </div>
        </div>
      </div>

      {createPortal(
      <AnimatePresence>
        {searchOpen && (
          <m.div
            role="presentation"
            onClick={() => setSearchOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 'var(--z-modal)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingTop: 'clamp(64px, 9vh, 104px)',
              paddingLeft: '1rem',
              paddingRight: '1rem',
            }}
          >
            <m.div
              ref={searchOverlayRef}
              role="dialog"
              aria-modal="true"
              aria-label="Search"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={{
                width: '100%',
                maxWidth: 640,
                maxHeight: '75vh',
                overflowY: 'auto',
                background: '#fff',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border-light)',
                padding: '1.25rem 1.5rem 1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'var(--border-light)',
                    fontSize: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text)',
                    cursor: 'pointer',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form
                onSubmit={submitSearch}
                role="search"
                aria-label="Search products"
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  marginBottom: '1.5rem',
                  border: '2px solid var(--color-primary)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                }}
              >
                <label htmlFor="site-search" className="sr-only">
                  Search for products, ingredients, or wellness
                </label>
                <input
                  id="site-search"
                  ref={searchInputRef}
                  type="text"
                  autoComplete="off"
                  placeholder="Search for products (e.g., 'Ashwagandha')"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: 'none',
                    background: '#fff',
                    fontSize: '1.05rem',
                    padding: '0.75rem 0.9rem',
                    fontFamily: 'var(--font-body)',
                    outline: 'none',
                    color: 'var(--color-text)',
                  }}
                />
                {q.trim() && (
                  <button
                    type="button"
                    onClick={() => { setQ(''); searchInputRef.current?.focus(); }}
                    aria-label="Clear search"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 0.75rem',
                      background: '#fff',
                      color: 'var(--color-muted)',
                      minWidth: 44,
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Submit search"
                  disabled={!q.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 1.1rem',
                    background: 'var(--color-primary)',
                    color: '#fff',
                    opacity: q.trim() ? 1 : 0.75,
                    cursor: q.trim() ? 'pointer' : 'default',
                    flexShrink: 0,
                    minWidth: 44,
                    transition: 'background 0.3s, transform 0.15s',
                  }}
                  onMouseEnter={(e) => { if (q.trim()) e.currentTarget.style.background = 'var(--color-primary-dark)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--color-primary)'; e.currentTarget.style.transform = 'scale(1)'; }}
                  onMouseDown={(e) => { if (q.trim()) e.currentTarget.style.transform = 'scale(0.94)'; }}
                  onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.4" />
                    <path d="M16 16l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </button>
              </form>

              {q.trim().length >= 2 ? (
                <div style={{ marginBottom: '1rem' }}>
                  {liveLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                      {[0, 1, 2].map((i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                          <div style={{ width: 52, height: 52, borderRadius: 10, background: 'var(--border-light)', flexShrink: 0 }} />
                          <div style={{ flex: 1 }}>
                            <div style={{ width: '55%', height: 12, borderRadius: 'var(--radius-xs)', background: 'var(--border-light)', marginBottom: 8 }} />
                            <div style={{ width: '25%', height: 12, borderRadius: 'var(--radius-xs)', background: 'var(--border-light)' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : liveProducts.length > 0 ? (
                    <>
                      <p style={{ color: 'var(--color-muted)', marginBottom: '0.75rem', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                        Products
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '1.25rem' }}>
                        {liveProducts.map((p) => {
                          const price = p.variants?.[0]?.price ?? p.price;
                          const mrp = p.mrp || price;
                          return (
                            <button
                              key={p._id}
                              type="button"
                              onClick={() => {
                                navigate(`/product/${p.slug}`);
                                setSearchOpen(false);
                                setQ('');
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.9rem',
                                padding: '0.55rem',
                                borderRadius: 'var(--radius-sm)',
                                background: 'transparent',
                                textAlign: 'left',
                                transition: 'background 0.15s',
                                width: '100%',
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(27,67,50,0.06)'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                            >
                              <img
                                src={p.images?.[0]?.url || 'https://placehold.co/52x52?text=P'}
                                alt=""
                                loading="lazy"
                                style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--border-light)', flexShrink: 0 }}
                                onError={(e) => { e.target.src = 'https://placehold.co/52x52?text=P'; }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 600, fontSize: '0.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {p.name}
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', flexShrink: 0 }}>
                                <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '0.92rem' }}>
                                  {formatCurrency(price)}
                                </span>
                                {mrp > price && (
                                  <span style={{ fontSize: '0.78rem', color: 'var(--color-muted)', textDecoration: 'line-through' }}>
                                    {formatCurrency(mrp)}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => openSearch(q.trim())}
                        style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          background: 'var(--color-primary)',
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.92rem',
                          cursor: 'pointer',
                          transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-primary-dark)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--color-primary)'; }}
                      >
                        View all results for &ldquo;{q.trim()}&rdquo;
                      </button>
                    </>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem 0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                        <SproutIcon />
                      </div>
                      <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.3rem' }}>
                        No results for &ldquo;{q.trim()}&rdquo;
                      </p>
                      <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                        Try a different term, or browse a category below.
                      </p>
                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {categories.slice(0, 3).map((cat) => (
                          <button
                            key={cat._id || cat.slug}
                            type="button"
                            onClick={() => {
                              navigate(`/shop?category=${cat.slug}`);
                              setSearchOpen(false);
                              setQ('');
                            }}
                            style={{
                              padding: '0.5rem 1rem',
                              borderRadius: 'var(--radius-pill)',
                              border: '1.5px solid var(--border)',
                              background: '#fff',
                              fontSize: '0.85rem',
                              fontWeight: 500,
                              color: 'var(--color-text)',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--color-primary)';
                              e.currentTarget.style.color = '#fff';
                              e.currentTarget.style.borderColor = 'var(--color-primary)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = '#fff';
                              e.currentTarget.style.color = 'var(--color-text)';
                              e.currentTarget.style.borderColor = 'var(--border)';
                            }}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {trendingSearches.length > 0 && (
                    <div>
                      <p style={{ color: 'var(--color-muted)', marginBottom: '1rem', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                        Trending Now
                      </p>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {trendingSearches.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => openSearch(s)}
                            style={{
                              padding: '0.55rem 1.1rem',
                              borderRadius: 'var(--radius-pill)',
                              border: '1.5px solid var(--color-accent)',
                              background: 'rgba(212,168,83,0.07)',
                              fontSize: '0.9rem',
                              fontWeight: 500,
                              color: 'var(--color-accent-dark)',
                              cursor: 'pointer',
                              minHeight: 44,
                              transition: 'all 0.2s',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--color-accent)';
                              e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(212,168,83,0.07)';
                              e.currentTarget.style.color = 'var(--color-accent-dark)';
                            }}
                          >
                            <TrendingIcon />{s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {popularSearches.length > 0 && (
                    <div style={{ marginTop: trendingSearches.length > 0 ? '1.75rem' : 0 }}>
                      <p style={{ color: 'var(--color-muted)', marginBottom: '1rem', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                        Popular Searches
                      </p>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {popularSearches.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => openSearch(s)}
                            style={{
                              padding: '0.55rem 1.1rem',
                              borderRadius: 'var(--radius-pill)',
                              border: '1.5px solid var(--border)',
                              background: '#fff',
                              fontSize: '0.9rem',
                              fontWeight: 500,
                              color: 'var(--color-text)',
                              cursor: 'pointer',
                              minHeight: 44,
                              transition: 'all 0.2s',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--color-primary)';
                              e.currentTarget.style.color = '#fff';
                              e.currentTarget.style.borderColor = 'var(--color-primary)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = '#fff';
                              e.currentTarget.style.color = 'var(--color-text)';
                              e.currentTarget.style.borderColor = 'var(--border)';
                            }}
                          >
                            <StarIcon />{s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>,
      document.body
      )}

      <style>{`
        @media (max-width: 899px) {
          .nav-desktop { display: none !important; }

          .navbar-logo-link img {
            width: 110px !important;
            height: 36px !important;
            min-height: 0 !important;
            object-fit: contain !important;
            object-position: left center !important;
          }
        }
        @media (min-width: 900px) {
          .mobile-only { display: none !important; }
        }
      `}</style>
    </header>
  );
}
