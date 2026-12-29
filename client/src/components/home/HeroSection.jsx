import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext.jsx';

function cloudinaryResize(url, width) {
  if (!url) return url;
  if (url.includes('/image/upload/')) {
    return url.replace(
      /(\/image\/upload\/)((?:[^/]+\/)*)(v\d+\/)/,
      `$1w_${width},c_fill,f_auto,q_auto/$3`
    );
  }
  return url;
}

const CMS_HERO_IMG = 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1600';

const DEFAULTS = {
  headline: "Nature's Wellness, Made for Everyday Life",
  subheadline:
    'Discover premium herbal teas, raw herbal powders, and botanical oils inspired by traditional herbal wisdom. Thoughtfully crafted to help you make nature a part of your everyday wellness routine.',
  ctaPrimaryText: 'Shop Bestsellers →',
  ctaPrimaryLink: '/shop',
  ctaSecondaryText: 'Explore Our Story',
  ctaSecondaryLink: '/about',
  backgroundImage:   cloudinaryResize(CMS_HERO_IMG, 1600),
  backgroundImageMd: cloudinaryResize(CMS_HERO_IMG, 1024),
  backgroundImageSm: cloudinaryResize(CMS_HERO_IMG, 768),
};

function LeafTrustIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function ShieldTrustIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function TruckTrustIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="1" y="3" width="15" height="13" rx="1" />
      <path d="M16 8h4l3 5v3h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

const heroContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13, delayChildren: 0.08 } },
};
const heroItem = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } },
};

export default function HeroSection({ content: propContent }) {
  const { settings } = useSettings();
  const freeShippingThreshold = settings.freeShippingThreshold;
  const HERO_TRUST = [
    { Icon: LeafTrustIcon, label: '100% Natural' },
    { Icon: ShieldTrustIcon, label: 'FSSAI Certified' },
    { Icon: TruckTrustIcon, label: `Free Shipping ₹${freeShippingThreshold}+` },
  ];
  const [content, setContent] = useState(DEFAULTS);

  useEffect(() => {
    if (!propContent || Object.keys(propContent).length === 0) return;

    setContent((prev) => {
      const next = { ...prev };
      let backgroundImageChanged = false;

      for (const [key, value] of Object.entries(propContent)) {
        const isEmpty = typeof value === 'string' ? value.trim() === '' : value == null;
        if (isEmpty) continue;
        next[key] = value;
        if (key === 'backgroundImage') backgroundImageChanged = true;
      }

      if (backgroundImageChanged && !propContent.backgroundImageSm) {
        next.backgroundImageSm = cloudinaryResize(next.backgroundImage, 768);
        next.backgroundImageMd = cloudinaryResize(next.backgroundImage, 1024);
      }

      return next;
    });
  }, [propContent]);

  const headlineLines = content.headline.split('\n');

  return (
    <section
      className="hero-section"
      aria-label="Hero banner"
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        color: '#fff',
        overflow: 'hidden',
      }}
    >
      <img
        src={content.backgroundImage}
        srcSet={`${content.backgroundImageSm} 768w, ${content.backgroundImageMd} 1024w, ${content.backgroundImage} 1600w`}
        sizes="100vw"
        alt=""
        aria-hidden="true"
        fetchpriority="high"
        decoding="async"
        loading="eager"
        crossOrigin="anonymous"
        width="1600"
        height="900"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 40%',
        }}
      />

      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(105deg, rgba(13,43,30,0.78) 0%, rgba(13,43,30,0.5) 55%, rgba(13,43,30,0.12) 100%)',
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2, padding: '2rem 0' }}>
        <m.div
          initial="hidden"
          animate="visible"
          variants={heroContainer}
          style={{ maxWidth: 640 }}
        >
          <m.p
            variants={heroItem}
            style={{
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              marginBottom: '1.25rem',
              color: 'var(--color-accent)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
            }}
          >
            <span aria-hidden style={{ display: 'inline-block', width: 28, height: 1.5, background: 'var(--color-accent)', borderRadius: 1 }} />
            Rooted in Indian Tradition
          </m.p>

          <h1
            className="hero-title"
            style={{
              fontSize: 'clamp(2.1rem, 5.5vw, 3.85rem)',
              lineHeight: 1.06,
              marginBottom: '1.35rem',
              fontWeight: 700,
              color: '#fff',
            }}
          >
            {headlineLines.map((line, i) => (
              <m.span key={i} variants={heroItem} style={{ display: 'block' }}>{line}</m.span>
            ))}
          </h1>

          <m.p
            variants={heroItem}
            style={{
              fontSize: 'clamp(0.95rem, 1.9vw, 1.08rem)',
              lineHeight: 1.7,
              opacity: 0.88,
              marginBottom: '2.35rem',
              maxWidth: '88%',
            }}
          >
            {content.subheadline}
          </m.p>

          <m.div variants={heroItem} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link
              to={content.ctaPrimaryLink}
              className="btn btn-accent-hero"
            >
              {content.ctaPrimaryText}
            </Link>
            <Link
              to={content.ctaSecondaryLink}
              className="btn btn-outline-white"
              style={{ minWidth: 168, fontSize: '0.9rem', fontWeight: 600 }}
            >
              {content.ctaSecondaryText}
            </Link>
          </m.div>

          <m.div
            variants={heroItem}
            style={{ display: 'flex', gap: '1.4rem', marginTop: '2.1rem', flexWrap: 'wrap' }}
          >
            {HERO_TRUST.map(({ Icon, label }) => (
              <span
                key={label}
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  letterSpacing: '0.03em',
                  opacity: 0.85,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Icon />
                {label}
              </span>
            ))}
          </m.div>
        </m.div>
      </div>

      <style>{`
        .hero-section {
          min-height: 88vh;
        }
        @media (max-width: 768px) {
          .hero-section { min-height: 75vh; }
        }
        @media (max-width: 480px) {
          .hero-section { min-height: 70vh; }
          .hero-section .container { padding: 1.5rem 0 !important; }
        }
        @media (max-width: 360px) {
          .hero-section { min-height: 65vh; }
        }
      `}</style>
    </section>
  );
}
