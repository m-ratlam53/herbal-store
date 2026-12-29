const steps = ['Cart', 'Shipping', 'Payment', 'Confirm'];

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function StepProgress({ current = 2 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
      {steps.map((label, idx) => {
        const n = idx + 1;
        const active = n === current;
        const done = n < current;
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                background: done || active ? 'var(--color-primary)' : 'var(--color-beige)',
                color: done || active ? '#fff' : 'var(--color-muted)',
                fontSize: '0.85rem',
              }}
            >
              {done ? <CheckIcon /> : n}
            </div>
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.06em', color: active ? 'var(--color-primary)' : 'var(--color-muted)', fontWeight: active ? 700 : 400 }}>{label}</span>
            {idx < steps.length - 1 && <span style={{ color: 'var(--color-beige)', margin: '0 0.25rem' }}>›</span>}
          </div>
        );
      })}
    </div>
  );
}
