import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { applyCoupon } from '../../services/couponService.js';
import Button from '../ui/Button.jsx';

export default function CouponInput({ subtotal, onApplied }) {
  const [code, setCode] = useState('');
  const [guestPrompt, setGuestPrompt] = useState(false);

  const apply = async () => {
    if (!code.trim()) return;
    setGuestPrompt(false);
    try {
      const { data } = await applyCoupon(code, subtotal);
      onApplied?.({ ...data, code });
      toast.success('Coupon applied');
    } catch (e) {
      if (e.response?.status === 401) {
        setGuestPrompt(true);
        return;
      }
      toast.error(e.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      apply();
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (guestPrompt) setGuestPrompt(false);
          }}
          onKeyDown={handleKey}
          placeholder="Coupon code"
          aria-label="Coupon code"
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-pill)',
            border: `1px solid ${guestPrompt ? '#fca5a5' : 'rgba(45,80,22,0.12)'}`,
            background: '#fff',
          }}
        />
        <Button type="button" onClick={apply} className="btn btn-primary" style={{ padding: '0.75rem 1.25rem' }}>
          Apply
        </Button>
      </div>

      {guestPrompt && (
        <div
          role="alert"
          style={{
            marginTop: '0.75rem',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius)',
            background: '#fefce8',
            border: '1px solid #fde68a',
            fontSize: '0.88rem',
            color: 'var(--color-text)',
          }}
        >
          <p style={{ margin: '0 0 0.6rem', fontWeight: 600 }}>
            Please log in to use coupon codes.
          </p>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link
              to="/login"
              className="btn btn-primary"
              style={{ padding: '0.4rem 1rem', fontSize: '0.82rem' }}
            >
              Log In
            </Link>
            <Link
              to="/register"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.4rem 1rem',
                border: '1.5px solid var(--color-primary)',
                borderRadius: 'var(--radius-pill)',
                color: 'var(--color-primary)',
                fontSize: '0.82rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Create Account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
