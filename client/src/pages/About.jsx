import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { m } from 'framer-motion';
import api from '../services/api.js';
import JsonLd from '../components/seo/JsonLd.jsx';

function SectionEyebrow({ children }) {
  return (
    <p
      style={{
        fontSize: '12px',
        fontWeight: 700,
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
        color: '#1B4332',
        marginBottom: '0.65rem',
      }}
    >
      {children}
    </p>
  );
}

const FALLBACK_REGIONS = [
  { botanical: 'Ashwagandha', region: 'Madhya Pradesh & Rajasthan', note: 'Harvested from black-cotton soil farms after a full growing season' },
  { botanical: 'Tulsi', region: 'Deccan Plateau, Karnataka', note: 'Small-plot organic cultivation in sacred garden traditions' },
  { botanical: 'Turmeric', region: 'Erode & Sangli', note: 'Single-origin cold-processed root, curcumin-verified batches' },
  { botanical: 'Brahmi', region: 'Wetlands of Southern India', note: 'Wild-harvested with seasonal rotation to protect native ecology' },
];

const FALLBACK_VALUES = [
  { title: 'Uncompromising Purity', description: 'No synthetic additives, artificial fillers or misleading labels. What is on the packet is precisely what is inside it.' },
  { title: 'Farm-to-Doorstep Traceability', description: 'We know the farm, the soil, and the season behind every ingredient we use — transparency is our foundation.' },
  { title: 'The Craft of Small Batches', description: 'Premium wellness cannot be manufactured at scale without compromise. We choose craft over volume, every time.' },
];

const FALLBACK_CERTS = ['FSSAI Certified', 'GMP Facility', 'Third-Party Tested', 'Small Batch', 'No Artificial Additives'];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function About() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    api.get('/api/about-content')
      .then(({ data }) => setContent(data))
      .catch(() => {});
  }, []);

  const heroHeadline = content?.hero?.headline || 'Our Roots';
  const heroSub = content?.hero?.subheadline || 'A botanical atelier honouring slow craft, transparent sourcing, and the quiet intelligence of plants.';
  const originHeadline = content?.origin?.headline || "A Conviction Born in India's Botanical Heritage";
  const originBody = content?.origin?.body || '';
  const sourcingHeadline = content?.sourcing?.headline || "We Don't Source from Intermediaries";
  const sourcingBody = content?.sourcing?.body || '';
  const regions = content?.sourcing?.regions?.length ? content.sourcing.regions : FALLBACK_REGIONS;
  const craftHeadline = content?.craftsmanship?.headline || 'Small Batches. No Shortcuts.';
  const craftBody = content?.craftsmanship?.body || '';
  const certifications = content?.craftsmanship?.certifications?.length ? content.craftsmanship.certifications : FALLBACK_CERTS;
  const values = content?.values?.length ? content.values : FALLBACK_VALUES;

  return (
    <>
      <Helmet>
        <title>Our Story & Philosophy | HerbStore</title>
        <meta name="description" content="Learn how HerbStore was founded on a deep respect for Indian botanical tradition, direct farm partnerships, and small-batch craftsmanship. 100% natural, FSSAI certified." />
        <link rel="canonical" href="https://www.example.com/about" />
        <meta property="og:title" content="Our Roots — HerbStore" />
        <meta property="og:description" content="Founded on Indian botanical tradition — direct farm partnerships and small-batch craftsmanship." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.example.com/about" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content="Our Roots — HerbStore" />
        <meta name="twitter:description" content="Founded on Indian botanical tradition — direct farm partnerships and small-batch craftsmanship." />
        <meta name="twitter:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'Our Story & Philosophy | HerbStore',
        url: 'https://www.example.com/about',
        description: 'Learn how HerbStore was founded on a deep respect for Indian botanical tradition, direct farm partnerships, and small-batch craftsmanship.',
        mainEntity: {
          '@type': 'Organization',
          '@id': 'https://www.example.com/#organization',
          name: 'HerbStore',
          url: 'https://www.example.com',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.example.com/logo.svg',
          },
          image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200',
          description: 'Premium herbal wellness brand rooted in Indian botanical tradition. Small-batch, FSSAI certified, direct farm partnerships.',
          email: 'hello@example.com',
          telephone: '+91 00000 00000',
          foundingDate: '2023',
          areaServed: 'IN',
          hasCredential: [
            { '@type': 'EducationalOccupationalCredential', name: 'FSSAI Certified' },
            { '@type': 'EducationalOccupationalCredential', name: 'GMP Facility' },
          ],
          sameAs: ['https://www.instagram.com/your-handle'],
        },
      }} />

      <section
        style={{
          minHeight: 340,
          backgroundImage:
            'linear-gradient(rgba(253,250,244,0.88), rgba(253,250,244,0.94)), url(https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1600&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '4rem 1rem',
        }}
      >
        <div style={{ maxWidth: 640 }}>
          <SectionEyebrow>Our Story</SectionEyebrow>
          <h1
            style={{
              fontSize: 'clamp(2.1rem, 4.5vw, 3.2rem)',
              marginBottom: '1rem',
              lineHeight: 1.1,
              fontFamily: 'var(--font-display)',
            }}
          >
            {heroHeadline}
          </h1>
          <p style={{ maxWidth: 520, margin: '0 auto', fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-muted)' }}>
            {heroSub}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '3.5rem',
            alignItems: 'center',
          }}
        >
          <m.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <SectionEyebrow>Why We Exist</SectionEyebrow>
            <h2 style={{ marginBottom: '1.25rem', lineHeight: 1.2 }}>
              {originHeadline}
            </h2>
            {originBody
              ? originBody.split('\n\n').map((para, i) => (
                  <p key={i} className="text-muted" style={{ lineHeight: 1.8, marginBottom: '1.25rem' }}>{para}</p>
                ))
              : (
                <>
                  <p className="text-muted" style={{ lineHeight: 1.8, marginBottom: '1.25rem' }}>
                    HerbStore began with a simple conviction: that the plants growing in India's forests, fields and highland farms hold an intelligence modern wellness has largely overlooked.
                  </p>
                  <p className="text-muted" style={{ lineHeight: 1.8 }}>
                    We are a botanical house — one that begins every product with the question: "What does this plant need, and who grows it best?"
                  </p>
                </>
              )
            }
          </m.div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <m.img
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              src="https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80"
              alt="Fresh botanical herbs and roots"
              style={{ borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', width: '100%', display: 'block' }}
            />
            <m.img
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.12 }}
              src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
              alt="Botanical powders and wellness preparations"
              style={{ borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', width: '100%', display: 'block' }}
            />
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--color-beige)', padding: '5rem 0' }}>
        <div className="container">
          <m.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 3.5rem' }}
          >
            <SectionEyebrow>Sourcing Philosophy</SectionEyebrow>
            <h2 style={{ marginBottom: '1rem', lineHeight: 1.2 }}>
              {sourcingHeadline}
            </h2>
            <p className="text-muted" style={{ lineHeight: 1.8 }}>
              {sourcingBody || 'Every botanical in our range can be traced to a specific farm or growing region in India. We visit our growers, understand their soil, and build relationships that span seasons.'}
            </p>
          </m.div>

          <div className="sourcing-grid">
            {regions.map((item, i) => (
              <m.div
                key={item.botanical}
                className="sourcing-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <div
                  style={{
                    width: 6,
                    height: 32,
                    background: 'var(--color-accent)',
                    borderRadius: 3,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <h3
                    style={{
                      margin: '0 0 0.3rem',
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.15rem',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {item.botanical}
                  </h3>
                  <p
                    style={{
                      margin: '0 0 0.4rem',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--color-accent)',
                    }}
                  >
                    {item.region}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-muted)', lineHeight: 1.6 }}>
                    {item.note}
                  </p>
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '3.5rem',
            alignItems: 'center',
          }}
        >
          <m.img
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            src="https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=800&q=80"
            alt="Herbal botanical preparation — small batch craftsmanship"
            style={{ borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-hover)', width: '100%', display: 'block' }}
          />

          <m.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <SectionEyebrow>Botanical Craftsmanship</SectionEyebrow>
            <h2 style={{ marginBottom: '1.25rem', lineHeight: 1.2 }}>
              {craftHeadline}
            </h2>
            {craftBody
              ? craftBody.split('\n\n').map((para, i) => (
                  <p key={i} className="text-muted" style={{ lineHeight: 1.8, marginBottom: '1.25rem' }}>{para}</p>
                ))
              : (
                <p className="text-muted" style={{ lineHeight: 1.8, marginBottom: '1.25rem' }}>
                  Every lot is processed within days of harvest to preserve its natural phytonutrient profile. Each formulation is third-party tested for purity before it leaves our facility.
                </p>
              )
            }

            <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              {certifications.map((label) => (
                <span
                  key={label}
                  style={{
                    padding: '0.4rem 1rem',
                    borderRadius: 'var(--radius-pill)',
                    border: '1.5px solid var(--color-beige)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    letterSpacing: '0.04em',
                    background: 'var(--color-bg)',
                  }}
                >
                  ✓ {label}
                </span>
              ))}
            </div>
          </m.div>
        </div>
      </section>

      <section style={{ background: 'var(--color-beige)', padding: '5rem 0' }}>
        <div className="container">
          <m.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto 3.5rem' }}
          >
            <SectionEyebrow>Core Ethos</SectionEyebrow>
            <h2 style={{ lineHeight: 1.15 }}>The Principles That Guide Everything</h2>
          </m.div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {values.map((v, i) => (
              <m.div
                key={v.title}
                className="card-surface"
                style={{ padding: '2rem 1.75rem' }}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div
                  style={{
                    width: 32,
                    height: 3,
                    background: 'var(--color-accent)',
                    borderRadius: 2,
                    marginBottom: '1.25rem',
                  }}
                />
                <h3
                  style={{
                    marginBottom: '0.75rem',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    color: 'var(--color-primary)',
                  }}
                >
                  {v.title}
                </h3>
                <p className="text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
                  {v.description || v.body}
                </p>
              </m.div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .sourcing-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        .sourcing-card {
          display: flex;
          gap: 1.1rem;
          align-items: flex-start;
          background: #fff;
          padding: 1.5rem;
          border-radius: var(--radius);
          box-shadow: 0 1px 8px rgba(0,0,0,0.05);
        }
        @media (max-width: 700px) {
          .sourcing-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
