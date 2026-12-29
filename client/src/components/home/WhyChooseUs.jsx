import { m } from 'framer-motion';

function LeafIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function HerbIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22V12" />
      <path d="M12 12c-2-2-6-3-8-1 0 4 4 7 8 5" />
      <path d="M12 12c2-2 6-3 8-1 0 4-4 7-8 5" />
      <path d="M12 8V4" />
      <path d="M9.5 6.5c0-1.5 1.1-3 2.5-3.5 1.4 0.5 2.5 2 2.5 3.5" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function SeedlingIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22V12" />
      <path d="M20 10c-4 0-8 2-8 8" />
      <path d="M4 10c4 0 8 2 8 8" />
      <path d="M12 10V2" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="7.05" y2="7.05" />
      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="19.07" x2="7.05" y2="16.95" />
      <line x1="16.95" y1="7.05" x2="19.07" y2="4.93" />
    </svg>
  );
}

function GemIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 2 7 12 22 22 7 12 2" />
      <line x1="2" y1="7" x2="22" y2="7" />
    </svg>
  );
}

const PILLARS = [
  {
    Icon: LeafIcon,
    title: '100% Natural',
    body: 'Every ingredient is sourced directly from trusted Indian farms — no artificial additives, no synthetic fillers, ever.',
  },
  {
    Icon: HerbIcon,
    title: 'Rooted in Ayurveda',
    body: 'Ancient Ayurvedic wisdom meets rigorous quality standards — formulated for the rhythms of modern daily life.',
  },
  {
    Icon: ShieldCheckIcon,
    title: 'FSSAI Certified',
    body: "Our facility meets India's highest food safety standards. Every batch is tested before it reaches your door.",
  },
  {
    Icon: SeedlingIcon,
    title: 'Sustainable Sourcing',
    body: 'Minimal packaging, ethical procurement, and a commitment to practices that honour the land we depend on.',
  },
  {
    Icon: SunIcon,
    title: 'Direct Farm Partnerships',
    body: 'We work directly with growers across India — ensuring fair compensation and complete farm-to-doorstep traceability.',
  },
  {
    Icon: GemIcon,
    title: 'No Compromise',
    body: "Batches that don't meet our purity benchmarks are rejected — your wellness is never a trade-off.",
  },
];

const CERTIFICATIONS = ['FSSAI Certified', 'Cruelty Free', 'Vegan Friendly'];

const ICONS = {
  leaf: LeafIcon,
  herb: HerbIcon,
  shield: ShieldCheckIcon,
  seedling: SeedlingIcon,
  sun: SunIcon,
  gem: GemIcon,
};

export default function WhyChooseUs({ content }) {
  const pillars = content?.whyChooseUs?.length
    ? content.whyChooseUs.map((item) => ({
        Icon: ICONS[item.icon] || LeafIcon,
        title: item.title,
        body: item.description,
      }))
    : PILLARS;
  const certifications = content?.certifications?.length ? content.certifications : CERTIFICATIONS;

  return (
    <section className="section-pad" style={{ background: '#fff' }}>
      <div className="container">
        <p
          style={{
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--color-accent)',
            marginBottom: '0.65rem',
          }}
        >
          Our Promise
        </p>
        <h2
          style={{
            textAlign: 'center',
            marginBottom: '0.75rem',
            fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
          }}
        >
          What Sets HerbStore Apart
        </h2>
        <p
          style={{
            textAlign: 'center',
            color: 'var(--color-muted)',
            maxWidth: 560,
            margin: '0 auto 3.5rem',
            lineHeight: 1.7,
            fontSize: '1rem',
          }}
        >
          Six principles that guide every product we make — from the farms we partner with
          to the formulation that reaches your shelf.
        </p>

        <div className="why-grid">
          {pillars.map((p) => (
            <m.div
              key={p.title}
              className="why-card"
              whileHover={{ y: -4, transition: { duration: 0.22, ease: 'easeOut' } }}
            >
              <div
                aria-hidden
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'rgba(27,67,50,0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-primary)',
                  flexShrink: 0,
                }}
              >
                <p.Icon />
              </div>
              <div>
                <h3
                  style={{
                    margin: '0 0 0.45rem',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.05rem',
                    color: 'var(--color-primary)',
                  }}
                >
                  {p.title}
                </h3>
                <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: '0.88rem', lineHeight: 1.65 }}>
                  {p.body}
                </p>
              </div>
            </m.div>
          ))}
        </div>

        <div
          style={{
            marginTop: '3.5rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          {certifications.map((cert) => (
            <span
              key={cert}
              style={{
                padding: '0.45rem 1.1rem',
                borderRadius: 'var(--radius-pill)',
                border: '1.5px solid var(--color-beige)',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--color-primary)',
                letterSpacing: '0.04em',
                background: 'var(--color-bg)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
              {cert}
            </span>
          ))}
        </div>
      </div>

      <style>{`
        .why-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .why-card {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
          padding: 1.5rem;
          border-radius: var(--radius);
          border: 1px solid var(--border-light);
          background: var(--color-bg);
          transition: box-shadow 0.3s ease;
        }
        .why-card:hover {
          box-shadow: var(--shadow-hover);
        }
        @media (max-width: 900px) {
          .why-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .why-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
        }
      `}</style>
    </section>
  );
}
