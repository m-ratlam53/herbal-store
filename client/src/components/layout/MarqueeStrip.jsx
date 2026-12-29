import { useSettings } from '../../context/SettingsContext.jsx';

export default function MarqueeStrip() {
  const { settings } = useSettings();
  const freeShippingThreshold = settings.freeShippingThreshold;

  const uspItems = [
    { icon: '✦', text: '100% Natural' },
    { icon: '✦', text: 'Cruelty-Free' },
    { icon: '✦', text: 'Small Batch Quality' },
    { icon: '✦', text: `Free Shipping Above ₹${freeShippingThreshold}` },
    { icon: '✦', text: 'FSSAI Certified' },
    { icon: '✦', text: 'Ethically Sourced' },
    { icon: '✦', text: 'Easy Returns' },
    { icon: '✦', text: 'Ayurveda Rooted' },
  ];
  return (
    <section
      style={{
        background: 'var(--color-primary)',
        color: '#fff',
        padding: '10px 0',
        overflow: 'hidden',
        position: 'relative',
      }}
      aria-label="Store highlights"
    >
      <div
        className="marquee-track"
        style={{
          display: 'flex',
          width: 'max-content',
          animation: 'marquee-scroll 45s linear infinite',
          willChange: 'transform',
        }}
      >
        {[...uspItems, ...uspItems, ...uspItems].map((item, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0 28px',
              whiteSpace: 'nowrap',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.03em',
            }}
          >
            <svg width="5" height="5" viewBox="0 0 5 5" aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="2.5" cy="2.5" r="2.5" fill="var(--color-accent)" />
            </svg>
            <span>{item.text}</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-33.333%); }
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track {
            animation: none;
            justify-content: center;
          }
        }
        @media (max-width: 480px) {
          .marquee-track { animation-duration: 35s; }
        }
      `}</style>
    </section>
  );
}
