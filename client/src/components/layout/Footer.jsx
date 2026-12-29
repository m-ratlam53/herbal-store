import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';
import { useSettings } from '../../context/SettingsContext.jsx';


const EXPLORE_LINKS = [
  { name: 'Home', to: '/' },
  { name: 'Shop', to: '/shop' },
  { name: 'About', to: '/about' },
  { name: 'Blog', to: '/blog' },
  { name: 'Contact', to: '/contact' },
];

const TRUST_ITEMS = [
  '100% Natural Ingredients',
  'Pan India Delivery',
];

const FALLBACK_CATEGORIES = [
  { _id: 'fallback-herbal-teas',      name: 'Herbal Teas',      slug: 'herbal-teas' },
  { _id: 'fallback-wellness-powders', name: 'Wellness Powders', slug: 'powders' },
  { _id: 'fallback-dry-fruits',       name: 'Dry Fruits',       slug: 'dry-fruits' },
  { _id: 'fallback-skincare',         name: 'Skincare',         slug: 'skincare' },
  { _id: 'fallback-hair-care',        name: 'Hair Care',        slug: 'hair-care' },
  { _id: 'fallback-raw-herbs',        name: 'Raw Herbs',        slug: 'raw-herbs' },
];

function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 7l10 7 10-7" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.49 12a19.79 19.79 0 01-3.07-8.67A2 2 0 012.4 1.11h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function VisaIcon() {
  return (
    <svg width="40" height="26" viewBox="0 0 40 26" fill="none" role="img" aria-label="Visa">
      <rect width="40" height="26" rx="4" fill="#2b5040" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
      <text
        x="20" y="14"
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize="11.5" fontWeight="800" fontStyle="italic"
        fontFamily="Arial, Helvetica, sans-serif" letterSpacing="0.5"
      >
        VISA
      </text>
    </svg>
  );
}

function MastercardIcon() {
  return (
    <svg width="40" height="26" viewBox="0 0 40 26" fill="none" role="img" aria-label="Mastercard">
      <rect width="40" height="26" rx="4" fill="#2b5040" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
      <text
        x="20" y="14"
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize="10.5" fontWeight="800"
        fontFamily="Arial, Helvetica, sans-serif" letterSpacing="0.5"
      >
        MC
      </text>
    </svg>
  );
}

function UPIIcon() {
  return (
    <svg width="40" height="26" viewBox="0 0 40 26" fill="none" role="img" aria-label="UPI">
      <rect width="40" height="26" rx="4" fill="#2b5040" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
      <text
        x="20" y="14"
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize="9.5" fontWeight="800"
        fontFamily="Arial, Helvetica, sans-serif" letterSpacing="1"
      >
        UPI
      </text>
    </svg>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const [categoryLinks, setCategoryLinks] = useState([]);
  const [siteContent, setSiteContent] = useState(null);

  useEffect(() => {
    api.get('/api/categories')
      .then(({ data }) => {
        const active = data.filter(c => c.isActive && c.productCount !== 0).slice(0, 6);
        if (active.length > 0) setCategoryLinks(active);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/api/site-content')
      .then(({ data }) => setSiteContent(data))
      .catch(() => {});
  }, []);

  const storeEmail = settings.storeEmail;
  const storePhone = settings.storePhone;
  const instagramHandle = settings.instagramHandle || 'your-handle';
  const fssaiNumber = settings.fssaiNumber;
  const gstNumber = settings.gstNumber;

  const shopCategories = categoryLinks.length > 0 ? categoryLinks : FALLBACK_CATEGORIES;

  const footer = siteContent?.footer;
  const tagline = footer?.tagline || 'Ancient herbal wisdom, thoughtfully crafted for modern living.';
  const exploreLinks = footer?.exploreLinks?.length ? footer.exploreLinks : EXPLORE_LINKS;
  const trustItems = footer?.trustItems?.length ? footer.trustItems : TRUST_ITEMS;
  const copyrightText = footer?.copyrightText || 'HerbStore. All rights reserved.';
  const madeInText = footer?.madeInText || 'Proudly made in India · 100% Natural · FSSAI Licensed';

  return (
    <footer style={{ background: 'var(--color-primary)', color: '#fff', marginTop: 'auto' }}>
      <div className="container" style={{ padding: '2rem 0 1.25rem' }}>

        <div className="footer-grid">

          <div className="footer-col">
            <Link to="/" aria-label="HerbStore home" style={{ display: 'block', width: 'fit-content' }}>
              <img
                src="/logo-light.svg"
                alt="HerbStore"
                style={{ display: 'block', height: 44, width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
                loading="eager"
              />
            </Link>
            <span className="footer-brand-dash" aria-hidden="true" />
            <p className="footer-tagline">
              {tagline}
            </p>
            <a
              href={`https://www.instagram.com/${instagramHandle}/`}
              target="_blank"
              rel="noreferrer"
              aria-label={`@${instagramHandle} — Follow HerbStore on Instagram`}
              className="footer-social-link"
            >
              <InstagramIcon />
              <span>@{instagramHandle}</span>
            </a>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Shop</h3>
            <nav aria-label="Product categories">
              <div className="footer-nav-grid">
                {shopCategories.map(({ _id, name, slug }) => (
                  <Link key={_id} to={`/shop?category=${slug}`} className="footer-link">{name}</Link>
                ))}
              </div>
            </nav>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Company</h3>
            <nav aria-label="Company navigation">
              <div className="footer-nav-list">
                {exploreLinks.map(({ name, to }, i) => (
                  <Link key={`${to}-${i}`} to={to} className="footer-link">{name}</Link>
                ))}
              </div>
            </nav>

            <h4 className="footer-subheading">Customer Care</h4>
            <nav aria-label="Customer care">
              <div className="footer-nav-inline">
                <Link to="/account" className="footer-link">Track Order</Link>
                <Link to="/contact" className="footer-link">Contact Us</Link>
              </div>
            </nav>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Contact</h3>
            <div className="footer-contact-list">
              <a href={`mailto:${storeEmail}`} className="footer-contact-link">
                <EmailIcon />
                <span>{storeEmail}</span>
              </a>
              <a href={`tel:${(storePhone || '').replace(/\s/g, '')}`} className="footer-contact-link">
                <PhoneIcon />
                <span>{storePhone}</span>
              </a>
            </div>

            <h4 className="footer-subheading">Certified &amp; Trusted</h4>
            <ul className="footer-trust-list" aria-label="Trust indicators">
              {trustItems.map((label, i) => (
                <li key={`${label}-${i}`} className="footer-trust-row">
                  <CheckIcon />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        <div className="footer-payment-row">
          <div className="footer-payment-block">
            <p className="footer-label-xs">Secure Payments</p>
            <div className="footer-payment-icons">
              <UPIIcon />
              <VisaIcon />
              <MastercardIcon />
            </div>
          </div>

          <div className="footer-fssai-block">
            <span className="footer-fssai-badge">
              <ShieldIcon />
              FSSAI: {fssaiNumber}
            </span>
            {gstNumber && (
              <span className="footer-gst">GSTIN: {gstNumber}</span>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} {copyrightText}
          </p>
          <p className="footer-made-in">
            {madeInText}
          </p>
          <nav aria-label="Legal" className="footer-legal-nav">
            <Link to="/privacy-policy" className="footer-legal-link">Privacy Policy</Link>
            <span className="footer-sep" aria-hidden="true">|</span>
            <Link to="/terms-of-service" className="footer-legal-link">Terms of Service</Link>
          </nav>
        </div>

      </div>

      <style>{`

        .footer-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr 1fr 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        .footer-col {
          display: flex;
          flex-direction: column;
        }


        .footer-tagline {
          margin: 0.5rem 0 0.65rem;
          opacity: 0.7;
          font-size: 0.85rem;
          line-height: 1.6;
          font-family: var(--font-body);
        }
        .footer-social-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          color: rgba(255, 255, 255, 0.75);
          text-decoration: none;
          font-size: 0.82rem;
          font-weight: 600;
          width: fit-content;
          transition: color 0.22s ease;
        }
        .footer-social-link:hover {
          color: var(--color-accent);
        }


        .footer-heading {
          font-family: var(--font-body);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.13em;
          color: var(--color-accent);
          margin: 0 0 0.65rem;
          padding-bottom: 0.35rem;
          border-bottom: 1px solid rgba(212, 168, 83, 0.3);
          line-height: 1.3;
          text-transform: uppercase;
          width: fit-content;
        }
        .footer-subheading {
          font-family: var(--font-body);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.11em;
          color: var(--color-accent);
          margin: 1.5rem 0 0.65rem;
          padding-top: 0.9rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          line-height: 1.3;
          width: fit-content;
        }
        .footer-brand-dash {
          display: block;
          width: 28px;
          height: 1.5px;
          background: var(--color-accent);
          margin: 0.85rem 0 0;
        }


        .footer-nav-list,
        .footer-nav-grid {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          row-gap: 0.6rem;
        }
        .footer-nav-inline {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          row-gap: 0.5rem;
          column-gap: 1.1rem;
        }
        .footer-link {
          position: relative;
          display: inline-block;
          color: rgba(255, 255, 255, 0.7);
          text-decoration: none;
          font-size: 0.9rem;
          font-family: var(--font-body);
          width: fit-content;
          padding-bottom: 1px;
          transition: color 0.22s ease;
        }
        .footer-link::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -1px;
          width: 100%;
          height: 1px;
          background: var(--color-accent);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.22s ease;
        }
        .footer-link:hover {
          color: #fff;
        }
        .footer-link:hover::after {
          transform: scaleX(1);
        }


        .footer-contact-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          font-size: 0.9rem;
        }
        .footer-contact-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: rgba(255, 255, 255, 0.72);
          text-decoration: none;
          width: fit-content;
          transition: color 0.22s ease;
        }
        .footer-contact-link:hover {
          color: var(--color-accent);
        }


        .footer-trust-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          row-gap: 0.45rem;
        }
        .footer-trust-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.72);
        }
        .footer-trust-row svg {
          color: var(--color-accent);
          flex-shrink: 0;
        }


        .footer-payment-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.25rem;
          margin-top: 1.75rem;
          padding: 1.25rem 92px 0 0;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        .footer-payment-block {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .footer-label-xs {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          opacity: 0.8;
          color: #fff;
          margin: 0;
        }
        .footer-payment-icons {
          display: flex;
          gap: 5px;
          flex-wrap: wrap;
          align-items: center;
        }
        .footer-payment-icons svg {
          opacity: 0.82;
          transition: opacity 0.2s ease;
          cursor: default;
        }
        .footer-payment-icons svg:hover {
          opacity: 1;
        }


        .footer-fssai-block {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .footer-fssai-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: rgba(255, 255, 255, 0.09);
          border: 1px solid rgba(255, 255, 255, 0.18);
          color: rgba(255, 255, 255, 0.82);
          font-size: var(--text-xs);
          font-weight: 700;
          padding: 3px 8px;
          border-radius: var(--radius-xs);
          width: fit-content;
          letter-spacing: 0.04em;
        }
        .footer-gst {
          font-size: 10px;
          opacity: 0.45;
          font-family: monospace;
          letter-spacing: 0.03em;
        }


        .footer-bottom {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 1rem;
          margin-top: 1.25rem;
          padding: 1rem 92px 0 0;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        .footer-copyright {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.78);
          margin: 0;
          font-family: var(--font-body);
        }
        .footer-legal-nav {
          display: flex;
          align-items: center;
          justify-self: end;
        }
        .footer-sep {
          margin: 0 0.45rem;
          opacity: 0.35;
        }
        .footer-legal-link {
          color: rgba(255, 255, 255, 0.88);
          text-decoration: none;
          transition: color 0.2s ease;
          display: inline-flex;
          align-items: center;
          min-height: 28px;
          padding: 0 0.25rem;
        }
        .footer-legal-link:hover {
          color: var(--color-accent);
        }
        .footer-made-in {
          font-size: var(--text-xs);
          color: rgba(255, 255, 255, 0.72);
          margin: 0;
          text-align: center;
          font-family: var(--font-body);
        }


        @media (max-width: 1024px) {
          .footer-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.75rem 2.5rem;
          }
        }


        @media (max-width: 900px) {
          .footer-bottom {
            display: flex;
            flex-direction: column;
            text-align: center;
            gap: 0.5rem;
            padding-right: 0;
          }
          .footer-made-in {
            margin-top: 0;
          }
          .footer-legal-nav {
            justify-content: center;
          }
        }


        @media (max-width: 600px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .footer-col {
            align-items: center;
            text-align: center;
          }
          .footer-nav-list,
          .footer-nav-grid,
          .footer-contact-list,
          .footer-trust-list {
            justify-content: center;
            align-items: center;
          }

          .footer-heading,
          .footer-subheading {
            margin-left: auto;
            margin-right: auto;
          }
          .footer-link::after {
            transform-origin: center;
          }
          .footer-contact-link,
          .footer-social-link,
          .footer-trust-row {
            justify-content: center;
          }
          .footer-payment-icons {
            justify-content: center;
          }

          .footer-payment-row {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 1.1rem;
            padding-right: 0;
          }
          .footer-fssai-block {
            flex-direction: column;
          }

          .footer-legal-link {
            opacity: 0.75;
          }

          .footer-legal-nav {
            padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
          }
        }


      `}</style>
    </footer>
  );
}
