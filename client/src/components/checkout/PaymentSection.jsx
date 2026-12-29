function UpiIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="5" y1="18" x2="19" y2="18"/></svg>;
}
function CardIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>;
}
function BankIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="3" y1="21" x2="21" y2="21"/><line x1="5" y1="21" x2="5" y2="10"/><line x1="10" y1="21" x2="10" y2="10"/><line x1="14" y1="21" x2="14" y2="10"/><line x1="19" y1="21" x2="19" y2="10"/><polygon points="12 2 21 8 3 8"/></svg>;
}
function WalletIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5h-4a2 2 0 0 1 0-4z"/></svg>;
}
function CashIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 10v4M18 10v4"/></svg>;
}

const ONLINE_METHOD_BADGES = [
  { label: 'UPI', Icon: UpiIcon },
  { label: 'Cards', Icon: CardIcon },
  { label: 'Net Banking', Icon: BankIcon },
  { label: 'Wallets', Icon: WalletIcon },
];

export default function PaymentSection({ tab, setTab, codEnabled }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <label className={`delivery-option${tab === 'ONLINE' ? ' selected' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', flex: 1 }}>
          <input
            type="radio"
            name="paymentMethod"
            checked={tab === 'ONLINE'}
            onChange={() => setTab('ONLINE')}
            style={{ accentColor: 'var(--color-primary)', width: 18, height: 18, marginTop: 2, flexShrink: 0 }}
            aria-label="Pay online"
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Online Payment</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '2px' }}>
              Pay securely via UPI, Cards, Net Banking or Wallets
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
              {ONLINE_METHOD_BADGES.map(({ label, Icon }) => (
                <span key={label} className="pay-method-badge">
                  <Icon />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </label>

      {codEnabled && (
        <label className={`delivery-option${tab === 'COD' ? ' selected' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', flex: 1 }}>
            <input
              type="radio"
              name="paymentMethod"
              checked={tab === 'COD'}
              onChange={() => setTab('COD')}
              style={{ accentColor: 'var(--color-primary)', width: 18, height: 18, marginTop: 2, flexShrink: 0 }}
              aria-label="Cash on delivery"
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Cash on Delivery</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '2px' }}>
                Pay with cash when your botanical parcel arrives
              </div>
            </div>
          </div>
          <span style={{ color: 'var(--color-muted)', flexShrink: 0 }}><CashIcon /></span>
        </label>
      )}

      <style>{`
        .pay-method-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.3rem 0.6rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-light);
          background: var(--color-beige-light);
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  );
}
