import { formatCurrency } from '../../utils/formatCurrency.js';
import QuantitySelector from '../ui/QuantitySelector.jsx';

export default function CartItem({ item, onRemove, onQty }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '72px 1fr auto',
        gap: '0.75rem',
        alignItems: 'center',
        padding: '0.75rem 0',
        borderBottom: '1px solid rgba(255,255,255,0.15)',
      }}
    >
      <img src={item.image} alt={item.name} width={72} height={72} loading="lazy" style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover' }} onError={(e) => { e.target.src = 'https://placehold.co/72x72?text=P'; }} />
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{item.name}</div>
        <div className="serif-accent" style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
          {item.variant}
        </div>
        <button
          type="button"
          onClick={() => onRemove(item)}
          style={{ background: 'transparent', color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginTop: '0.25rem' }}
        >
          Remove
        </button>
      </div>
      <div style={{ textAlign: 'right' }}>
        <QuantitySelector
          value={item.quantity}
          label={item.name}
          onChange={(q) => onQty(item, q)}
          min={0}
          max={99}
        />
        <div style={{ marginTop: '0.35rem', fontFamily: 'var(--font-display)' }}>{formatCurrency(item.price * item.quantity)}</div>
      </div>
    </div>
  );
}
