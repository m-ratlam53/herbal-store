import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal.jsx';

export default function DeleteAccountModal({ open, onClose, onConfirm }) {
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setPassword('');
    setConfirmed(false);
    setSubmitting(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!confirmed || !password) return;
    setSubmitting(true);
    try {
      await onConfirm(password);
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Delete your account">
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <p className="text-muted" style={{ margin: 0 }}>
          This permanently deletes your profile, saved addresses, and wishlist, and removes your
          personal details from past orders. This cannot be undone.
        </p>
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Confirm your password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              fontSize: '1rem',
            }}
          />
        </label>
        <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.85rem' }}>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            style={{ marginTop: '0.2rem' }}
          />
          <span>I understand this permanently deletes my account and personal data.</span>
        </label>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={handleClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn"
            style={{ background: '#dc2626', color: '#fff' }}
            disabled={!confirmed || !password || submitting}
          >
            {submitting ? 'Deleting…' : 'Delete my account'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
