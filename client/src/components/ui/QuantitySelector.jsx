export default function QuantitySelector({ value, min = 1, max = 99, onChange, disabled, label = 'item' }) {
  const dec = () => value > min && onChange(value - 1);
  const inc = () => value < max && onChange(value + 1);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        background: '#fff',
        borderRadius: 'var(--radius-pill)',
        padding: '0.2rem 0.5rem',
        border: '1px solid rgba(45,80,22,0.12)',
      }}
    >
      <button
        type="button"
        onClick={dec}
        disabled={disabled || value <= min}
        aria-label={`Decrease ${label} quantity`}
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: 'transparent',
          color: 'var(--color-primary)',
          fontSize: '1.1rem',
        }}
      >
        −
      </button>
      <span data-testid="qty-value" style={{ minWidth: 24, textAlign: 'center', fontWeight: 600, color: 'var(--color-primary)' }}>{value}</span>
      <button
        type="button"
        onClick={inc}
        disabled={disabled || value >= max}
        aria-label={`Increase ${label} quantity`}
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: 'transparent',
          color: 'var(--color-primary)',
          fontSize: '1.1rem',
        }}
      >
        +
      </button>
    </div>
  );
}
