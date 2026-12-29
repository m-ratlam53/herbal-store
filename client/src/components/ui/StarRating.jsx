function Star({ filled, size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'var(--color-accent)' : 'none'}
      stroke="var(--color-accent)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function StarRating({ value, rating, count, size = 14 }) {
  const score = value ?? rating ?? 0;
  const full = Math.min(5, Math.max(0, Math.round(score)));

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
      <span
        role="img"
        aria-label={`${score.toFixed(1)} out of 5 stars`}
        style={{ display: 'inline-flex', gap: 1 }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} filled={i < full} size={size} />
        ))}
      </span>
      {count != null && (
        <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
          {Number(score).toFixed(1)} ({count} {count === 1 ? 'Review' : 'Reviews'})
        </span>
      )}
    </div>
  );
}
