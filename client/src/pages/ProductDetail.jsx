import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { m } from 'framer-motion';
import toast from 'react-hot-toast';
import ProductGallery from '../components/product/ProductGallery.jsx';
import ProductInfo from '../components/product/ProductInfo.jsx';
import RelatedProducts from '../components/product/RelatedProducts.jsx';
import FrequentlyBoughtTogether from '../components/product/FrequentlyBoughtTogether.jsx';
import ReviewList from '../components/product/ReviewList.jsx';
import Loader from '../components/ui/Loader.jsx';
import { getProductBySlug } from '../services/productService.js';
import { useCart } from '../hooks/useCart.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { trackViewItem } from '../services/analytics.js';
import JsonLd from '../components/seo/JsonLd.jsx';

function HowToUseSteps({ text }) {
  const lines = (text || '')
    .split(/\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const steps =
    lines.length >= 3
      ? lines.slice(0, 3)
      : [...lines, 'Steep or mix as directed on pack.', 'Enjoy mindfully.', 'Store in a cool, dry place.'].slice(0, 3);

  return (
    <ol style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--color-muted)', lineHeight: 1.85 }}>
      {steps.map((line, i) => (
        <li key={i} style={{ marginBottom: '0.65rem' }}>
          <strong style={{ color: 'var(--color-text)' }}>Step {i + 1}.</strong> {line}
        </li>
      ))}
    </ol>
  );
}

function SectionHeading({ children }) {
  return (
    <h2
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(1.25rem, 2.5vw, 1.45rem)',
        marginBottom: '1rem',
        marginTop: 0,
        color: 'var(--color-primary)',
        paddingBottom: '0.5rem',
        borderBottom: '2px solid var(--color-beige-light)',
      }}
    >
      {children}
    </h2>
  );
}

function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="accordion-item">
      <button
        type="button"
        className="accordion-btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <svg
          className={`accordion-chevron${open ? ' open' : ''}`}
          width="18" height="18" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div className={`accordion-body-wrap${open ? ' open' : ''}`}>
        <div className="accordion-body-inner">
          <div className="accordion-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { dispatch } = useCart();
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [ctaVisible, setCtaVisible] = useState(true);
  const ctaRef = useRef(null);

  useEffect(() => {
    getProductBySlug(slug)
      .then(({ data }) => {
        setProduct(data);
        trackViewItem({
          _id: data._id,
          name: data.name,
          category: data.categories?.[0],
          price: data.variants?.[0]?.price ?? data.price ?? 0,
        });
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!ctaRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setCtaVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(ctaRef.current);
    return () => observer.disconnect();
  }, [product]);

  if (loading) {
    return (
      <div className="container section-pad" style={{ textAlign: 'center' }}>
        <Loader />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section-pad" style={{ textAlign: 'center' }}>
        <Helmet>
          <title>Product Not Found | HerbStore</title>
        </Helmet>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-beige)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ margin: '0 auto 1rem' }}>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <h2 style={{ fontFamily: 'var(--font-display)' }}>Product not found</h2>
        <p style={{ color: 'var(--color-muted)' }}>This product may have been removed or the URL is incorrect.</p>
      </div>
    );
  }

  const ingredients = product.ingredients || [];
  const benefits = product.benefits || [];

  const variants = product.variants?.length
    ? product.variants
    : [{ weight: 'Standard', price: product.price, stock: product.stock }];
  const price = variants[0]?.price ?? product.price;

  const currentVariant = variants[variantIdx];
  const stickyInStock = (currentVariant?.stock ?? 99) > 0;

  const handleStickyAddToCart = () => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0]?.url,
        price: currentVariant?.price ?? price,
        variant: product.variants?.length ? currentVariant?.weight : '',
        qty,
      },
    });
    toast.success('Added to cart');
  };

  const metaTitle = product.seo?.metaTitle || `${product.name} | HerbStore`;
  const metaDesc = product.seo?.metaDescription
    || product.shortDescription
    || `${product.description?.substring(0, 155)}…`
    || `Buy ${product.name} at HerbStore. 100% natural, FSSAI certified herbal products.`;
  const metaKeywords = product.seo?.keywords?.join(', ')
    || `${product.name}, herbal, natural, ${(product.categories || []).join(', ')}, HerbStore`;
  const canonicalUrl = `https://www.example.com/product/${product.slug}`;
  const ogImage = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200';

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDesc} />
        <meta name="keywords" content={metaKeywords} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta property="product:price:amount" content={variants[0]?.price ?? product.price} />
        <meta property="product:price:currency" content="INR" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDesc} />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.example.com' },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://www.example.com/shop' },
          { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
        ],
      }} />

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description || product.name,
        image: product.images?.map((img) => img.url) || [],
        sku: product._id,
        brand: {
          '@type': 'Brand',
          name: 'HerbStore',
        },
        offers: variants.map((v) => ({
          '@type': 'Offer',
          price: v.price ?? product.price,
          priceCurrency: 'INR',
          availability: (v.stock > 0 || product.stock > 0)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          seller: {
            '@type': 'Organization',
            name: 'HerbStore',
          },
          url: `https://www.example.com/product/${product.slug}`,
        })),
        ...(product.numReviews > 0 && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.ratings?.toFixed(1) || '5.0',
            reviewCount: product.numReviews,
            bestRating: '5',
            worstRating: '1',
          },
        }),
      }} />

      <section className="section-pad" style={{ background: 'var(--color-bg)' }}>
        <div className="container">
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="product-detail-grid">
              <ProductGallery images={product.images} name={product.name} />
              <ProductInfo
                product={product}
                variantIdx={variantIdx}
                setVariantIdx={setVariantIdx}
                qty={qty}
                setQty={setQty}
                ctaRef={ctaRef}
              />
            </div>
          </m.div>
        </div>
      </section>

      <section style={{ background: '#fff', paddingTop: '2rem', paddingBottom: '2.5rem' }}>
        <div className="container">
          <div className="accordion-wrap">
            {product.description && (
              <AccordionItem title="About This Product">
                <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--color-muted)', fontSize: '0.97rem' }}>
                  {product.description}
                </p>
              </AccordionItem>
            )}

            {benefits.length > 0 && (
              <AccordionItem title="Key Benefits">
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {benefits.map((b) => (
                    <li
                      key={b}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.6rem',
                        fontSize: '0.95rem',
                        lineHeight: 1.6,
                        color: 'var(--color-muted)',
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, marginTop: '4px' }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {b}
                    </li>
                  ))}
                </ul>
              </AccordionItem>
            )}

            {ingredients.length > 0 && (
              <AccordionItem title="Key Ingredients">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {ingredients.map((ing) => (
                    <span
                      key={ing}
                      style={{
                        padding: '0.45rem 1rem',
                        borderRadius: 'var(--radius-pill)',
                        background: 'var(--color-beige-light)',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: 'var(--color-primary)',
                        border: '1px solid var(--color-beige)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
                      {ing}
                    </span>
                  ))}
                </div>
              </AccordionItem>
            )}

            <AccordionItem title="How to Use">
              <HowToUseSteps text={product.howToUse} />
            </AccordionItem>
          </div>
        </div>
      </section>

      <FrequentlyBoughtTogether slug={product.slug} currentProduct={product} />

      <section className="section-pad" style={{ background: 'var(--color-bg)' }}>
        <div className="container">
          <ReviewList productId={product._id} avgRating={product.ratings || 0} reviewCount={product.numReviews || 0} />
        </div>
      </section>

      <div className="pdp-last-section">
        <RelatedProducts slug={product.slug} />
      </div>

      <div
        className={`sticky-mobile-cta${ctaVisible ? ' sticky-hidden' : ''}`}
        role="complementary"
        aria-label="Quick add to cart"
        aria-hidden={ctaVisible}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--color-text)', maxWidth: '60%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {product.name}
          </span>
          <span style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
            {formatCurrency(currentVariant?.price ?? price)}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="sticky-add-to-cart"
          style={{ width: '100%', padding: '0.9rem', fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em' }}
          onClick={handleStickyAddToCart}
          disabled={!stickyInStock}
        >
          {stickyInStock ? 'ADD TO CART' : 'OUT OF STOCK'}
        </button>
      </div>

      <style>{`
        .product-detail-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          align-items: start;
        }
        @media (min-width: 900px) {
          .product-detail-grid {
            grid-template-columns: 1fr 1.2fr;
            gap: 3rem;
          }
        }
        .accordion-wrap { max-width: 720px; }
        .accordion-item { border-bottom: 1px solid var(--border-light); }
        .accordion-item:first-child { border-top: 1px solid var(--border-light); }
        .accordion-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 1.1rem 0;
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--color-primary);
        }
        .accordion-btn:hover { color: var(--color-accent); }
        .accordion-chevron {
          flex-shrink: 0;
          transition: transform 0.3s ease;
        }
        .accordion-chevron.open { transform: rotate(180deg); }
        .accordion-body-wrap {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.35s ease;
        }
        .accordion-body-wrap.open { grid-template-rows: 1fr; }
        .accordion-body-inner { overflow: hidden; }
        .accordion-body { padding-bottom: 1.35rem; }

        .sticky-mobile-cta {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: #fff;
          padding: 0.75rem 1rem env(safe-area-inset-bottom, 0px);
          box-shadow: 0 -4px 20px rgba(0,0,0,0.12);
          z-index: var(--z-overlay);
          border-top: 1px solid var(--border-light);
          transition: transform 0.3s ease;
        }
        .sticky-mobile-cta.sticky-hidden {
          transform: translateY(110%);
          pointer-events: none;
        }
        @media (max-width: 899px) {
          .sticky-mobile-cta {
            display: block;
          }

          .pdp-last-section {
            padding-bottom: 120px !important;
          }
        }
      `}</style>
    </>
  );
}
