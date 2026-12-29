import { useEffect, useState, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams, Link } from 'react-router-dom';
import JsonLd from '../components/seo/JsonLd.jsx';
import api from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import { SkeletonProductGrid } from '../components/ui/Skeleton.jsx';
import { getProducts } from '../services/productService.js';
import { resolveSearch } from '../services/searchService.js';

const shortBenefitLabel = (str) => {
  const colonIdx = str.indexOf(':');
  if (colonIdx > 0 && colonIdx < 60) return str.slice(0, colonIdx).trim();
  return str.length > 40 ? `${str.slice(0, 40).trim()}…` : str;
};

const SORT_OPTIONS = [
  { label: 'Featured',          value: 'featured' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Newest First',      value: 'newest' },
  { label: 'Best Rated',        value: 'rating' },
];

const CATEGORY_LABELS = {
  'herbal-teas':      'Herbal Teas',
  'powders':          'Wellness Powders',
  'skincare':         'Skincare',
  'hair-care':        'Hair Care',
  'supplements':      'Supplements',
  'wellness':         'Wellness Elixirs',
  'gift-sets':        'Gift Sets',
  'loose-leaf':       'Loose Leaf',
  'tea-bags':         'Tea Bags',
  'oils-serums':      'Oils & Serums',
  'powders-capsules': 'Powders & Capsules',
  'best-sellers':     'Best Sellers',
  'new-arrivals':     'New Arrivals',
};

const FALLBACK_SHORTCUTS = [
  { _id: 'f1', name: 'Herbal Teas',      slug: 'herbal-teas' },
  { _id: 'f2', name: 'Wellness Powders', slug: 'powders' },
  { _id: 'f3', name: 'Skincare',         slug: 'skincare' },
  { _id: 'f4', name: 'Hair Care',        slug: 'hair-care' },
  { _id: 'f5', name: 'Supplements',      slug: 'supplements' },
];

const TEASE_THRESHOLD = 8;
const PAGE_SIZE = 12;

function ComingSoonCard({ item, storeEmail = 'hello@example.com' }) {
  return (
    <article style={{
      background: '#fff', borderRadius: 'var(--radius)',
      overflow: 'hidden', border: '1px dashed var(--border)', opacity: 0.82,
    }}>
      <div style={{
        aspectRatio: '1/1', background: 'linear-gradient(135deg, var(--color-bg) 0%, #e8efe8 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '0.5rem', padding: '1.5rem',
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
        <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-primary)', background: 'rgba(27,67,50,0.08)', padding: '3px 10px', borderRadius: 'var(--radius-pill)' }}>
          {item.eta}
        </span>
      </div>
      <div style={{ padding: '1rem 1rem 1.1rem' }}>
        <p style={{ margin: '0 0 0.25rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text)' }}>{item.name}</p>
        <p style={{ margin: '0 0 0.75rem', fontSize: '11px', color: 'var(--color-muted)' }}>{item.category}</p>
        <a
          href={`mailto:${storeEmail}?subject=Notify me: ${encodeURIComponent(item.name)}`}
          style={{ display: 'block', textAlign: 'center', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--color-primary)', color: 'var(--color-primary)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textDecoration: 'none', transition: 'all 0.2s' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-primary)'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-primary)'; }}
        >
          NOTIFY ME
        </a>
      </div>
    </article>
  );
}

function EmptyState({ keyword, category, categoryShortcuts, recommendedProducts, recommendedCategories }) {
  return (
    <div style={{ padding: '4rem 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(27,67,50,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </div>
        <h2 style={{ marginBottom: '0.75rem', color: 'var(--color-primary)', fontSize: 'clamp(1.25rem, 3vw, 1.75rem)', fontFamily: 'var(--font-display)' }}>
          {keyword ? `No results for "${keyword}"` : 'No products in this category yet'}
        </h2>
        <p style={{ color: 'var(--color-muted)', maxWidth: 400, margin: '0 auto 2rem', lineHeight: 1.65 }}>
          {keyword ? 'Try a different search term, or explore our full herbal collection below.' : 'This range is coming soon. Explore our most-loved categories.'}
        </p>
        <Link to="/shop" className="btn btn-primary" style={{ marginRight: '0.75rem' }}>Browse All Products</Link>
        {keyword && <Link to="/shop?category=herbal-teas" className="btn btn-outline">Explore Herbal Teas</Link>}
      </div>
      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '3rem' }}>
        <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>Explore Our Collections</p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {categoryShortcuts.map((cat) => (
            <Link key={cat._id || cat.slug} to={`/shop?category=${cat.slug}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', borderRadius: 'var(--radius-pill)', border: '1.5px solid var(--border)', background: '#fff', color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none', minHeight: 44 }}>
              {cat.name || cat.label}
            </Link>
          ))}
        </div>
      </div>
      {recommendedProducts?.length > 0 && (
        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '3rem', marginTop: '3rem' }}>
          <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>You Might Like</p>
          <div className="product-grid">{recommendedProducts.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </div>
      )}
      {recommendedCategories?.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>Browse Categories</p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {recommendedCategories.map((cat) => (
              <Link key={cat._id} to={`/shop?category=${cat.slug}`} style={{ display: 'flex', alignItems: 'center', padding: '0.65rem 1.25rem', borderRadius: 'var(--radius-pill)', border: '1.5px solid var(--border)', background: '#fff', color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none', minHeight: 44 }}>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
      <div style={{ marginTop: '3rem', background: 'rgba(27,67,50,0.04)', borderRadius: 'var(--radius)', padding: '1.75rem', textAlign: 'center', border: '1px solid var(--border-light)' }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '0.5rem' }}>100% Natural. FSSAI Certified.</p>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', margin: 0 }}>Every product is sourced directly from farms, tested for purity, and delivered to your door.</p>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="filter-chip">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label} filter`} className="filter-chip-remove">
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </span>
  );
}

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  return (
    <div className="shop-pagination" role="navigation" aria-label="Pagination">
      <button type="button" className="pag-btn" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span className="pag-info">Page {page} of {total}</span>
      <button type="button" className="pag-btn" onClick={() => onChange(page + 1)} disabled={page === total} aria-label="Next page">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  );
}

function SidebarContent({ category, categoryShortcuts, catCounts, totalCount, benefit, benefitTags, benefitCounts, onCategoryChange, onBenefitChange }) {
  return (
    <div className="sidebar-inner">
      <div className="sidebar-section">
        <h2 className="sidebar-heading">Categories</h2>
        <ul className="sidebar-cats">
          <li>
            <button type="button" className={`sidebar-cat-btn${!category ? ' active' : ''}`} onClick={() => onCategoryChange('')}>
              <span>All Products</span>
              <span className="cat-count">{totalCount}</span>
            </button>
          </li>
          {categoryShortcuts.map((cat) => (
            <li key={cat._id || cat.slug}>
              <button type="button" className={`sidebar-cat-btn${category === cat.slug ? ' active' : ''}`} onClick={() => onCategoryChange(category === cat.slug ? '' : cat.slug)}>
                <span>{cat.name}</span>
                <span className="cat-count">{catCounts[cat.slug] || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-section">
        <h2 className="sidebar-heading">By Benefit</h2>
        <div className="benefit-tags">
          {benefitTags.map((tag) => (
            <button type="button" key={tag} className={`benefit-tag${benefit === tag ? ' active' : ''}`} onClick={() => onBenefitChange(benefit === tag ? '' : tag)} title={tag}>
              <span>{shortBenefitLabel(tag)}</span>
              {benefitCounts[tag] > 0 && <span className="cat-count">{benefitCounts[tag]}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const keyword  = params.get('keyword')  || '';
  const category = params.get('category') || '';
  const sort     = params.get('sort')     || 'featured';
  const benefit  = params.get('benefit')  || '';

  const { settings } = useSettings();
  const storeEmail = settings.storeEmail;

  const [products, setProducts]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [categoryShortcuts, setCategoryShortcuts] = useState(FALLBACK_SHORTCUTS);
  const [comingSoon, setComingSoon]           = useState([]);
  const [recommended, setRecommended]         = useState({ products: [], categories: [] });
  const [catCounts, setCatCounts]             = useState({});
  const [totalCount, setTotalCount]           = useState(0);
  const [page, setPage]                      = useState(1);
  const [filtersOpen, setFiltersOpen]         = useState(false);

  useEffect(() => {
    api.get('/api/categories')
      .then(({ data }) => { const active = data.filter(c => c.isActive && c.productCount !== 0); if (active.length > 0) setCategoryShortcuts(active); })
      .catch(() => {});
    api.get('/api/site-content')
      .then(({ data }) => { if (data?.comingSoonProducts?.length > 0) setComingSoon(data.comingSoonProducts); })
      .catch(() => {});
    getProducts({ limit: 100 })
      .then(res => {
        const counts = {};
        (res.data.products || []).forEach(p => (p.categories || []).forEach(c => { counts[c] = (counts[c] || 0) + 1; }));
        setCatCounts(counts);
        setTotalCount(res.data.total || 0);
      })
      .catch(() => {});
  }, []);

  const updateParam = useCallback((key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }, [params, setParams]);

  useEffect(() => {
    setLoading(true);
    getProducts({ keyword, category, limit: 48, sort })
      .then((res) => setProducts(res.data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [keyword, category, sort]);

  useEffect(() => { setPage(1); }, [keyword, category, sort, benefit]);

  useEffect(() => {
    if (loading || products.length > 0 || !keyword) { setRecommended({ products: [], categories: [] }); return; }
    resolveSearch(keyword)
      .then(({ data }) => setRecommended({ products: data.recommendedProducts || [], categories: data.recommendedCategories || [] }))
      .catch(() => setRecommended({ products: [], categories: [] }));
  }, [loading, products.length, keyword]);

  const benefitTags = useMemo(() => {
    const all = products.flatMap(p => p.benefits || []);
    return [...new Set(all)].filter(Boolean).slice(0, 12);
  }, [products]);

  const benefitCounts = useMemo(() => {
    const counts = {};
    products.forEach(p => (p.benefits || []).forEach(b => { counts[b] = (counts[b] || 0) + 1; }));
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!benefit) return products;
    return products.filter(p => p.benefits?.some(b => b.toLowerCase().includes(benefit.toLowerCase())));
  }, [products, benefit]);

  const totalPages      = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const visibleProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCount     = [category, benefit, keyword].filter(Boolean).length;

  const categoryLabel = category
    ? (categoryShortcuts.find(c => c.slug === category)?.name
        || CATEGORY_LABELS[category]
        || category.replace(/-/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()))
    : null;
  const heroHeading   = keyword ? `Search: "${keyword}"` : categoryLabel || 'Botanical Essentials';

  const handleCategoryChange = (val) => { updateParam('category', val); setFiltersOpen(false); };
  const handleBenefitChange  = (val) => { updateParam('benefit', val);  setFiltersOpen(false); };
  const handlePageChange     = (n)   => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const shopCanonical = `https://www.example.com/shop${category ? `?category=${category}` : ''}`;
  const shopMetaTitle = category
    ? `${categoryLabel} — Natural & Herbal | HerbStore`
    : keyword ? `Search: "${keyword}" | HerbStore` : 'Shop All Natural Herbal Products | HerbStore';
  const shopMetaDesc = category
    ? `Shop premium ${categoryLabel?.toLowerCase()} — 100% natural, FSSAI certified and sourced from Indian farms. Free shipping above ₹720.`
    : 'Explore our complete collection of herbal teas, wellness powders, natural skincare and hair care. 100% natural, FSSAI certified — delivered across India.';
  const shopOgImage = 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200';

  return (
    <>
      <Helmet>
        <title>{shopMetaTitle}</title>
        <meta name="description" content={shopMetaDesc} />
        <link rel="canonical" href={shopCanonical} />
        <meta property="og:title" content={shopMetaTitle} />
        <meta property="og:description" content={shopMetaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={shopCanonical} />
        <meta property="og:image" content={shopOgImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content={shopMetaTitle} />
        <meta name="twitter:description" content={shopMetaDesc} />
        <meta name="twitter:image" content={shopOgImage} />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.example.com' },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://www.example.com/shop' },
          ...(category ? [{ '@type': 'ListItem', position: 3, name: categoryLabel, item: shopCanonical }] : []),
        ],
      }} />

      <section className="shop-hero">
        <div className="container">
          <nav aria-label="Breadcrumb">
            <ol className="shop-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li>{categoryLabel ? <Link to="/shop">Shop</Link> : <span aria-current="page">Shop</span>}</li>
              {categoryLabel && <><li aria-hidden="true">/</li><li aria-current="page">{categoryLabel}</li></>}
            </ol>
          </nav>
          <h1 className="shop-hero-title">{heroHeading}</h1>
          {!keyword && !category && (
            <p className="shop-hero-desc">
              Explore our curated collection of herbal teas, wellness powders, and natural skincare — crafted for the modern apothecary.
            </p>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container">

          <div className="mobile-filter-bar">
            <button type="button" className="filter-toggle-btn" onClick={() => setFiltersOpen(true)} aria-expanded={filtersOpen}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
              Filters
              {activeCount > 0 && <span className="filter-count-badge">{activeCount}</span>}
            </button>
            <div className="mobile-sort-wrap">
              <label htmlFor="shop-sort-mob" className="sort-label">Sort by:</label>
              <select id="shop-sort-mob" value={sort} onChange={(e) => updateParam('sort', e.target.value)} className="sort-select">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="shop-layout">

            <aside className="shop-sidebar" aria-label="Product filters">
              <SidebarContent
                category={category}
                categoryShortcuts={categoryShortcuts}
                catCounts={catCounts}
                totalCount={totalCount}
                benefit={benefit}
                benefitTags={benefitTags}
                benefitCounts={benefitCounts}
                onCategoryChange={handleCategoryChange}
                onBenefitChange={handleBenefitChange}
              />
            </aside>

            <div className="shop-main">

              <div className="shop-toolbar">
                <div className="shop-toolbar-left">
                  <span className="shop-count">
                    {loading ? 'Loading…' : `Showing ${filteredProducts.length} Result${filteredProducts.length !== 1 ? 's' : ''}`}
                  </span>
                  {category && <FilterChip label={categoryLabel} onRemove={() => updateParam('category', '')} />}
                  {benefit  && <FilterChip label={shortBenefitLabel(benefit)}  onRemove={() => updateParam('benefit', '')} />}
                  {keyword  && <FilterChip label={`"${keyword}"`} onRemove={() => updateParam('keyword', '')} />}
                </div>
                <div className="shop-toolbar-right">
                  <label htmlFor="shop-sort" className="sort-label">Sort by:</label>
                  <select id="shop-sort" value={sort} onChange={(e) => updateParam('sort', e.target.value)} className="sort-select">
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {loading ? (
                <SkeletonProductGrid count={6} />
              ) : filteredProducts.length === 0 ? (
                <EmptyState keyword={keyword} category={category} categoryShortcuts={categoryShortcuts} recommendedProducts={recommended.products} recommendedCategories={recommended.categories} />
              ) : (
                <>
                  <div className="product-grid">
                    {visibleProducts.map(p => <ProductCard key={p._id} product={p} />)}
                    {page === totalPages && !keyword && !category && filteredProducts.length < TEASE_THRESHOLD &&
                      comingSoon.slice(0, TEASE_THRESHOLD - filteredProducts.length).map((t, i) => (
                        <ComingSoonCard key={t._id || t.id || i} item={{ ...t, eta: t.eta || 'Coming Soon' }} storeEmail={storeEmail} />
                      ))
                    }
                  </div>
                  {page === totalPages && !keyword && !category && filteredProducts.length < TEASE_THRESHOLD && (
                    <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: 'var(--color-muted)', fontStyle: 'italic' }}>
                      New products dropping soon.{' '}
                      <a href={`mailto:${storeEmail}`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Get notified →</a>
                    </p>
                  )}
                  <Pagination page={page} total={totalPages} onChange={handlePageChange} />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="filter-overlay" style={{ display: filtersOpen ? 'block' : 'none' }} onClick={() => setFiltersOpen(false)} aria-hidden="true" />
      <div className={`filter-drawer${filtersOpen ? ' open' : ''}`} aria-label="Filters" role="dialog" aria-modal="true">
        <div className="filter-drawer-header">
          <span className="filter-drawer-title">Filters</span>
          <button type="button" className="filter-drawer-close" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <SidebarContent
          category={category}
          categoryShortcuts={categoryShortcuts}
          catCounts={catCounts}
          totalCount={totalCount}
          benefit={benefit}
          benefitTags={benefitTags}
          benefitCounts={benefitCounts}
          onCategoryChange={handleCategoryChange}
          onBenefitChange={handleBenefitChange}
        />
        <button type="button" className="btn btn-primary filter-drawer-apply" onClick={() => setFiltersOpen(false)}>
          View {filteredProducts.length} Result{filteredProducts.length !== 1 ? 's' : ''}
        </button>
      </div>

      <style>{`

        .shop-hero {
          padding: 2.5rem 0 1.75rem;
          background: var(--color-bg);
          border-bottom: 1px solid var(--border-light);
        }
        .shop-breadcrumb {
          display: flex; align-items: center; gap: 0.4rem;
          list-style: none; padding: 0; margin: 0 0 0.6rem;
          font-size: 12px; color: var(--color-muted);
        }
        .shop-breadcrumb a { color: var(--color-muted); text-decoration: none; }
        .shop-breadcrumb a:hover { color: var(--color-primary); }
        .shop-hero-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          color: var(--color-primary);
          margin: 0 0 0.5rem; font-weight: 700;
        }
        .shop-hero-desc {
          color: var(--color-muted); font-size: 0.97rem;
          max-width: 540px; margin: 0; line-height: 1.7;
        }


        .shop-layout {
          display: grid;
          grid-template-columns: 210px 1fr;
          gap: 2.5rem;
          align-items: start;
        }
        .shop-sidebar {
          position: sticky;
          top: 6rem;
          max-height: calc(100vh - 8rem);
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 24px), transparent 100%);
          mask-image: linear-gradient(to bottom, #000 calc(100% - 24px), transparent 100%);
        }


        .sidebar-inner { display: flex; flex-direction: column; gap: 1.75rem; }
        .sidebar-heading {
          font-size: 10px; font-weight: 800; letter-spacing: 0.15em;
          text-transform: uppercase; color: var(--color-muted); margin: 0 0 0.75rem;
        }
        .sidebar-cats { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.35rem; }
        .sidebar-cat-btn {
          display: flex; align-items: center; justify-content: space-between;
          width: 100%; padding: 0.5rem 0.6rem;
          background: none; border: none; border-radius: var(--radius-sm);
          cursor: pointer; font-size: 0.88rem; color: var(--color-text);
          transition: background 0.15s, color 0.15s; text-align: left;
        }
        .sidebar-cat-btn:hover { background: var(--color-beige-light); }
        .sidebar-cat-btn.active { background: var(--color-primary); color: #fff; font-weight: 600; }
        .sidebar-cat-btn.active .cat-count { background: rgba(255,255,255,0.2); color: #fff; }
        .cat-count {
          font-size: 11px; background: var(--color-beige-light); color: var(--color-muted);
          padding: 1px 7px; border-radius: var(--radius-pill); flex-shrink: 0;
        }
        .benefit-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .benefit-tag {
          display: inline-flex; align-items: center; gap: 0.35rem; width: auto; padding: 0.35rem 0.7rem;
          background: none; border: 1.5px solid var(--border); border-radius: var(--radius-pill);
          cursor: pointer; font-size: 0.82rem; color: var(--color-text);
          text-align: left; transition: background 0.15s, color 0.15s, border-color 0.15s;
        }
        .benefit-tag:hover { background: var(--color-beige-light); }
        .benefit-tag.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; font-weight: 600; }
        .benefit-tag.active .cat-count { background: rgba(255,255,255,0.2); color: #fff; }


        .shop-toolbar {
          display: flex; align-items: center; justify-content: space-between;
          gap: 0.75rem; flex-wrap: wrap;
          margin-bottom: 1.5rem; padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-light);
        }
        .shop-toolbar-left { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
        .shop-toolbar-right { display: flex; align-items: center; gap: 0.5rem; }
        .shop-count { font-size: 0.88rem; color: var(--color-muted); }
        .sort-label { font-size: 0.88rem; color: var(--color-muted); white-space: nowrap; }
        .sort-select {
          border: 1.5px solid var(--border); border-radius: var(--radius-sm);
          padding: 0.45rem 0.75rem; font-size: 0.88rem;
          background: #fff; color: var(--color-text); cursor: pointer; outline: none; min-height: 38px;
        }


        .filter-chip {
          display: inline-flex; align-items: center; gap: 0.35rem;
          padding: 0.3rem 0.5rem 0.3rem 0.75rem;
          background: var(--color-primary); color: #fff;
          border-radius: var(--radius-pill); font-size: 12px; font-weight: 600;
        }
        .filter-chip-remove {
          background: rgba(255,255,255,0.25); border: none; border-radius: 50%;
          width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #fff; padding: 0; flex-shrink: 0;
        }
        .filter-chip-remove:hover { background: rgba(255,255,255,0.4); }


        .shop-pagination {
          display: flex; align-items: center; justify-content: center;
          gap: 1.25rem; margin-top: 2.5rem;
        }
        .pag-btn {
          width: 38px; height: 38px; border-radius: 50%;
          border: 1.5px solid var(--border); background: #fff; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s; color: var(--color-text);
        }
        .pag-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .pag-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .pag-info { font-size: 0.88rem; color: var(--color-muted); }


        .mobile-filter-bar { display: none; }
        .filter-toggle-btn {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.6rem 1rem; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
          background: #fff; cursor: pointer; font-size: 0.88rem; font-weight: 600; color: var(--color-text);
        }
        .filter-count-badge {
          background: var(--color-primary); color: #fff;
          width: 18px; height: 18px; border-radius: 50%;
          font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center;
        }
        .mobile-sort-wrap { display: flex; align-items: center; gap: 0.5rem; }


        .filter-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 998;
        }
        .filter-drawer {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: #fff; border-radius: 16px 16px 0 0;
          padding: 0 1.25rem 2rem; z-index: 999;
          max-height: 82vh; overflow-y: auto;
          transform: translateY(100%);
          transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1);
        }
        .filter-drawer.open { transform: translateY(0); }
        .filter-drawer-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1.1rem 0 1rem; border-bottom: 1px solid var(--border-light);
          margin-bottom: 1.25rem; position: sticky; top: 0; background: #fff; z-index: 1;
        }
        .filter-drawer-title { font-weight: 700; font-size: 1rem; color: var(--color-primary); }
        .filter-drawer-close { background: none; border: none; cursor: pointer; color: var(--color-text); padding: 0.25rem; }
        .filter-drawer-apply { width: 100%; margin-top: 1.5rem; padding: 0.9rem; }


        @media (max-width: 899px) {
          .shop-layout { grid-template-columns: 1fr; }
          .shop-sidebar { display: none; }
          .shop-toolbar-right { display: none; }
          .mobile-filter-bar {
            display: flex; align-items: center; justify-content: space-between;
            gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap;
          }
        }
        @media (min-width: 900px) {
          .filter-overlay,
          .filter-drawer { display: none !important; }
        }
      `}</style>
    </>
  );
}
