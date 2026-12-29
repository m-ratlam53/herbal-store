export default function Badge({ children, tone = 'green', className = '' }) {
  const map = {
    green: { bg: 'rgba(107, 143, 62, 0.15)', color: 'var(--color-primary)' },
    brown: { bg: 'rgba(107, 68, 35, 0.12)', color: 'var(--color-brown)' },
    yellow: { bg: 'rgba(212, 175, 55, 0.2)', color: '#7a5a00' },
    muted: { bg: 'var(--color-beige)', color: 'var(--color-muted)' },
  };
  const s = map[tone] || map.green;
  return (
    <span
      className={className}
      style={{
        display: 'inline-block',
        fontSize: '0.7rem',
        fontWeight: 600,
        letterSpacing: '0.06em',
        padding: '0.35rem 0.75rem',
        borderRadius: 'var(--radius-pill)',
        background: s.bg,
        color: s.color,
      }}
    >
      {children}
    </span>
  );
}
