import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import { useWishlist } from '../hooks/useWishlist.js';
import api, { setStoredAuthToken } from '../services/api.js';
import ProductCard from '../components/product/ProductCard.jsx';
import { getMyOrders, getOrderInvoice } from '../services/orderService.js';
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  updateProfile,
  updatePassword,
} from '../services/authService.js';
import DeleteAccountModal from '../components/account/DeleteAccountModal.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import Loader from '../components/ui/Loader.jsx';
import Modal from '../components/ui/Modal.jsx';
import AddressForm from '../components/ui/AddressForm.jsx';

const statusColors = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#06b6d4',
  delivered: '#10b981',
  cancelled: '#ef4444',
};

function PkgIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>; }
function ChkIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>; }
function GearIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>; }
function TrkIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>; }
function HomeIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function XIcon() { return <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>; }
function DownloadIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>; }

function DashIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>; }
function BagIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }
function PinIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>; }
function UserIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function HeartIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>; }
function LogoutIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }

const statusSteps = [
  { key: 'pending', label: 'Order Placed', Icon: PkgIcon },
  { key: 'confirmed', label: 'Confirmed', Icon: ChkIcon },
  { key: 'processing', label: 'Processing', Icon: GearIcon },
  { key: 'shipped', label: 'Shipped', Icon: TrkIcon },
  { key: 'delivered', label: 'Delivered', Icon: HomeIcon },
];

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', Icon: DashIcon },
  { key: 'orders', label: 'My Orders', Icon: BagIcon },
  { key: 'addresses', label: 'Addresses', Icon: PinIcon },
  { key: 'profile', label: 'Profile', Icon: UserIcon },
  { key: 'wishlist', label: 'Wishlist', Icon: HeartIcon },
];

function OrderTrackingModal({ order, open, onClose }) {
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  if (!order) return null;

  const currentStepIndex = statusSteps.findIndex(s => s.key === order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';
  const invoiceAvailable = order.orderStatus !== 'pending' && order.orderStatus !== 'cancelled';

  const handleDownloadInvoice = async () => {
    setDownloadingInvoice(true);
    try {
      const { data } = await getOrderInvoice(order._id);
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${String(order._id).slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Could not download invoice. Please try again.');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Order #${String(order._id).slice(-6)}`} wide>
      <div style={{ padding: '1rem 0' }}>
        {isCancelled ? (
          <div style={{ textAlign: 'center', padding: '2rem', background: '#fef2f2', borderRadius: 12 }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><XIcon /></div>
            <h3 style={{ color: '#dc2626', margin: 0 }}>Order Cancelled</h3>
            <p className="text-muted">This order has been cancelled.</p>
          </div>
        ) : (
          <div className="acct-tracker-row">
            <div className="acct-tracker-line-bg" />
            <div
              className="acct-tracker-line-fill"
              style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
            />
            {statusSteps.map((step, index) => (
              <div key={step.key} className="acct-tracker-step">
                <div
                  className="acct-tracker-circle"
                  style={{
                    background: index <= currentStepIndex ? 'var(--color-primary)' : '#e5e7eb',
                    color: index <= currentStepIndex ? '#fff' : '#9ca3af',
                  }}
                >
                  <step.Icon />
                </div>
                <div className="acct-tracker-label" style={{ color: index <= currentStepIndex ? 'var(--color-primary)' : '#9ca3af' }}>
                  {step.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ background: 'var(--color-surface)', padding: '1rem', borderRadius: 12, marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--color-muted)' }}>ORDER DETAILS</h4>
          <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Order ID:</span>
              <span style={{ fontWeight: 600 }}>#{String(order._id).slice(-6)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Date:</span>
              <span>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Payment:</span>
              <span style={{ textTransform: 'capitalize' }}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Total:</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
          {invoiceAvailable && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleDownloadInvoice}
              disabled={downloadingInvoice}
              style={{ marginTop: '1rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.6rem', fontSize: '0.85rem', opacity: downloadingInvoice ? 0.7 : 1 }}
            >
              <DownloadIcon />{downloadingInvoice ? 'Preparing Invoice…' : 'Download Invoice'}
            </button>
          )}
        </div>

        <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 12, marginBottom: '1.25rem' }}>
          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Track Your Order</h4>
          {order.trackingNumber ? (
            <div>
              <p style={{ margin: '0 0 0.75rem', color: 'var(--color-primary)', fontWeight: 600 }}>Your order is on its way!</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'monospace', background: '#fff', padding: '4px 12px', borderRadius: '4px', border: '1px dashed var(--border)', wordBreak: 'break-all' }}>
                  {order.trackingNumber}
                </span>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(order.trackingNumber)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                >
                  Track Package ↗
                </a>
              </div>
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              Tracking info will appear here once shipped.
            </p>
          )}
        </div>

        <div style={{ background: 'var(--color-surface)', padding: '1rem', borderRadius: 12 }}>
          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--color-muted)' }}>SHIPPING ADDRESS</h4>
          <div style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>
            <div style={{ fontWeight: 600 }}>{order.shippingAddress?.fullName}</div>
            <div>{order.shippingAddress?.line1}</div>
            {order.shippingAddress?.line2 && <div>{order.shippingAddress?.line2}</div>}
            <div>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</div>
            <div className="text-muted">{order.shippingAddress?.phone}</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function OrderRow({ order: o, onTrack }) {
  return (
    <div className="acct-order-row card-surface">
      <img
        src={o.orderItems?.[0]?.image || 'https://placehold.co/88x88?text=Item'}
        alt={o.orderItems?.[0]?.name || ''}
        className="acct-order-thumb"
        onError={(e) => { e.target.src = 'https://placehold.co/88x88?text=Item'; }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700 }}>#{String(o._id).slice(-6)}</div>
        <div className="text-muted" style={{ fontSize: '0.85rem' }}>
          {new Date(o.createdAt).toDateString()}
        </div>
        <div>{formatCurrency(o.totalAmount)}</div>
        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: statusColors[o.orderStatus] || 'var(--color-accent)' }}>
          {o.orderStatus.charAt(0).toUpperCase() + o.orderStatus.slice(1)}
        </div>
      </div>
      <button type="button" className="btn btn-primary acct-order-track-btn" onClick={() => onTrack(o)}>
        Track Order
      </button>
    </div>
  );
}

function LoadErrorCard({ label, onRetry }) {
  return (
    <div className="card-surface" style={{ padding: '2rem', textAlign: 'center' }}>
      <p className="text-muted" style={{ marginBottom: '1rem' }}>Couldn't load your {label} right now.</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>Try Again</button>
    </div>
  );
}

function DashboardOverview({ user, orders, addresses, wishlistCount, loading, loadError, onRetry, onTrack, onNavigate }) {
  const recentOrders = orders.slice(0, 3);
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];

  return (
    <>
      <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Here's what's happening with your account.</p>

      <div className="acct-stats">
        <button type="button" className="card-surface acct-stat-card" onClick={() => onNavigate('orders')}>
          <span className="acct-stat-value">{orders.length}</span>
          <span className="acct-stat-label">Orders</span>
        </button>
        <button type="button" className="card-surface acct-stat-card" onClick={() => onNavigate('addresses')}>
          <span className="acct-stat-value">{addresses.length}</span>
          <span className="acct-stat-label">Addresses</span>
        </button>
        <button type="button" className="card-surface acct-stat-card" onClick={() => onNavigate('wishlist')}>
          <span className="acct-stat-value">{wishlistCount}</span>
          <span className="acct-stat-label">Wishlist</span>
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : loadError ? (
        <LoadErrorCard label="account data" onRetry={onRetry} />
      ) : (
        <div className="acct-dash-grid">
          <div>
            <div className="acct-card-head">
              <h3 style={{ margin: 0 }}>Recent Orders</h3>
              {orders.length > 0 && (
                <button type="button" className="acct-link-btn" onClick={() => onNavigate('orders')}>View all</button>
              )}
            </div>
            {recentOrders.length === 0 ? (
              <div className="card-surface" style={{ padding: '2rem', textAlign: 'center' }}>
                <p className="text-muted" style={{ margin: 0 }}>No orders yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                {recentOrders.map((o) => (
                  <OrderRow key={o._id} order={o} onTrack={onTrack} />
                ))}
              </div>
            )}
          </div>

          <div className="acct-side-stack">
            <div className="card-surface" style={{ padding: '1.25rem' }}>
              <div className="acct-card-head">
                <h3 style={{ margin: 0, fontSize: '1rem' }}>Profile</h3>
                <button type="button" className="acct-link-btn" onClick={() => onNavigate('profile')}>Edit</button>
              </div>
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
                <div style={{ fontWeight: 600 }}>{user?.name}</div>
                <div className="text-muted">{user?.email}</div>
                {user?.phone && <div className="text-muted">{user.phone}</div>}
              </div>
            </div>

            <div className="card-surface" style={{ padding: '1.25rem' }}>
              <div className="acct-card-head">
                <h3 style={{ margin: 0, fontSize: '1rem' }}>Default Address</h3>
                <button type="button" className="acct-link-btn" onClick={() => onNavigate('addresses')}>
                  {defaultAddress ? 'Manage' : 'Add'}
                </button>
              </div>
              {defaultAddress ? (
                <div style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
                  <div style={{ fontWeight: 600 }}>{defaultAddress.fullName}</div>
                  <div className="text-muted">{defaultAddress.line1}</div>
                  <div className="text-muted">{defaultAddress.city}, {defaultAddress.state} - {defaultAddress.pincode}</div>
                </div>
              ) : (
                <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>No address saved yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function OrdersTab({ orders, loading, loadError, onRetry, onTrack }) {
  return (
    <>
      <h1 style={{ marginTop: 0 }}>My Orders</h1>
      <p className="text-muted">Tracking your natural journey.</p>
      {loading ? (
        <Loader />
      ) : loadError ? (
        <LoadErrorCard label="orders" onRetry={onRetry} />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {orders.map((o) => <OrderRow key={o._id} order={o} onTrack={onTrack} />)}
          {orders.length === 0 && (
            <div className="card-surface" style={{ padding: '2rem', textAlign: 'center' }}>
              <p className="text-muted" style={{ margin: 0 }}>No orders yet.</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function AddressesTab({ addresses, loading, loadError, onRetry, onAdd, onEdit, onDelete }) {
  return (
    <>
      <div className="acct-card-head" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Address Book</h1>
          <p className="text-muted">Where we send your botanical essentials.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          + Add Address
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : loadError ? (
        <LoadErrorCard label="addresses" onRetry={onRetry} />
      ) : addresses.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
          {addresses.map((addr) => (
            <div key={addr._id} className="card-surface" style={{ padding: '1rem', position: 'relative' }}>
              {addr.isDefault && (
                <span style={{ position: 'absolute', top: 8, right: 8, background: 'var(--color-primary)', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: 4, fontSize: '0.7rem', fontWeight: 600 }}>
                  DEFAULT
                </span>
              )}
              <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{addr.label}</div>
              <div style={{ fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                <div>{addr.fullName}</div>
                <div className="text-muted">{addr.line1}</div>
                {addr.line2 && <div className="text-muted">{addr.line2}</div>}
                <div className="text-muted">{addr.city}, {addr.state} - {addr.pincode}</div>
                <div className="text-muted">{addr.phone}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem', background: 'var(--color-muted)' }}
                  onClick={() => onEdit(addr)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem', background: '#dc2626' }}
                  onClick={() => onDelete(addr._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-surface" style={{ padding: '2rem', borderStyle: 'dashed', textAlign: 'center' }}>
          <p className="text-muted">No addresses saved yet.</p>
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            + Add Your First Address
          </button>
        </div>
      )}
    </>
  );
}

function WishlistTab({ ids }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/api/wishlist')
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [ids.length]);

  const items = products.filter((p) => ids.includes(String(p._id)));

  return (
    <>
      <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>My Wishlist</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
        {items.length > 0
          ? `${items.length} item${items.length > 1 ? 's' : ''} saved`
          : 'Your saved botanical essentials.'}
      </p>

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <div className="card-surface" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>♡</div>
          <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
            Nothing saved yet. Tap the heart on any product to save it here for later.
          </p>
          <Link to="/shop" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
            Browse Products
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

function ProfileTab({ user, profileForm, setProfileForm, profileSaving, onSaveProfile, passwordForm, setPasswordForm, passwordSaving, onSavePassword }) {
  return (
    <>
      <h1 style={{ marginTop: 0 }}>Profile</h1>
      <p className="text-muted">Your personal details and login.</p>

      <div className="card-surface" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h4 style={{ margin: '0 0 1rem' }}>Personal Details</h4>
        <form onSubmit={onSaveProfile} className="acct-form">
          <label className="acct-field">
            <span>Name</span>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              required
            />
          </label>
          <label className="acct-field">
            <span>Phone</span>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
          </label>
          <label className="acct-field">
            <span>Email</span>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              required
            />
            {profileForm.email !== user?.email && (
              <span className="acct-field-note">Changing your email will require re-verifying it.</span>
            )}
          </label>
          <div>
            <button type="submit" className="btn btn-primary" disabled={profileSaving}>
              {profileSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      <div className="card-surface" style={{ padding: '1.5rem' }}>
        <h4 style={{ margin: '0 0 1rem' }}>Change Password</h4>
        <form onSubmit={onSavePassword} className="acct-form">
          <label className="acct-field">
            <span>Current Password</span>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
              autoComplete="current-password"
            />
          </label>
          <label className="acct-field">
            <span>New Password</span>
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label className="acct-field">
            <span>Confirm New Password</span>
            <input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <div>
            <button type="submit" className="btn btn-primary" disabled={passwordSaving}>
              {passwordSaving ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default function Account() {
  const { user, logout, deleteAccount, setUser } = useAuth();
  const { ids: wishlistIds } = useWishlist();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [addressModal, setAddressModal] = useState({ open: false, address: null });
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: '', phone: '', email: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleDeleteAccount = async (password) => {
    await deleteAccount(password);
    toast.success('Your account and personal data have been deleted.');
    navigate('/');
  };

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '', email: user.email || '' });
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [ordersRes, addressesRes] = await Promise.all([
        getMyOrders(),
        getAddresses(),
      ]);
      setOrders(ordersRes.data);
      setAddresses(addressesRes.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      console.error('Error fetching data:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const emailChanged = profileForm.email !== user?.email;
      const { data } = await updateProfile(profileForm);
      setUser(data);
      toast.success(
        emailChanged
          ? 'Profile updated. Check your new email to verify it.'
          : 'Profile updated.'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setPasswordSaving(true);
    try {
      const { data } = await updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setStoredAuthToken(data.token);
      toast.success('Password updated.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleAddAddress = async (data) => {
    try {
      if (addressModal.address) {
        const res = await updateAddress(addressModal.address._id, data);
        setAddresses(res.data);
      } else {
        const res = await addAddress(data);
        setAddresses(res.data);
      }
      setAddressModal({ open: false, address: null });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await deleteAddress(id);
        setAddresses(addresses.filter(a => a._id !== id));
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete address');
      }
    }
  };

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();

  return (
    <>
      <Helmet>
        <title>My Account | HerbStore</title>
        <meta name="description" content="Manage your orders, addresses, and account details at HerbStore." />
      </Helmet>

      <section className="section-pad">
        <div className="container">
          <div className="acct-shell">
            <aside className="acct-sidebar card-surface">
              <div className="acct-user">
                <div className="acct-avatar">{initial}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="acct-user-name">{user?.name}</div>
                  {user?.createdAt && (
                    <div className="acct-user-meta serif-accent">
                      Member since {new Date(user.createdAt).getFullYear()}
                    </div>
                  )}
                </div>
              </div>

              <nav className="acct-nav">
                {NAV_ITEMS.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`acct-nav-btn ${activeTab === key ? 'active' : ''}`}
                  >
                    <Icon />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>

              <div className="acct-nav-footer">
                <button type="button" onClick={() => logout()} className="acct-logout-btn">
                  <LogoutIcon /> Log out
                </button>
                <button type="button" onClick={() => setDeleteModalOpen(true)} className="acct-delete-btn">
                  Delete account
                </button>
              </div>
            </aside>

            <div className="acct-main">
              {activeTab === 'dashboard' && (
                <DashboardOverview
                  user={user}
                  orders={orders}
                  addresses={addresses}
                  wishlistCount={wishlistIds.length}
                  loading={loading}
                  loadError={loadError}
                  onRetry={fetchData}
                  onTrack={setTrackingOrder}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'orders' && (
                <OrdersTab
                  orders={orders}
                  loading={loading}
                  loadError={loadError}
                  onRetry={fetchData}
                  onTrack={setTrackingOrder}
                />
              )}

              {activeTab === 'addresses' && (
                <AddressesTab
                  addresses={addresses}
                  loading={loading}
                  loadError={loadError}
                  onRetry={fetchData}
                  onAdd={() => setAddressModal({ open: true, address: null })}
                  onEdit={(addr) => setAddressModal({ open: true, address: addr })}
                  onDelete={handleDeleteAddress}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  user={user}
                  profileForm={profileForm}
                  setProfileForm={setProfileForm}
                  profileSaving={profileSaving}
                  onSaveProfile={handleProfileSave}
                  passwordForm={passwordForm}
                  setPasswordForm={setPasswordForm}
                  passwordSaving={passwordSaving}
                  onSavePassword={handlePasswordSave}
                />
              )}

              {activeTab === 'wishlist' && <WishlistTab ids={wishlistIds} />}
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={addressModal.open}
        onClose={() => setAddressModal({ open: false, address: null })}
        title={addressModal.address ? 'Edit Address' : 'Add New Address'}
      >
        <AddressForm
          address={addressModal.address}
          onSave={handleAddAddress}
          onCancel={() => setAddressModal({ open: false, address: null })}
        />
      </Modal>

      <OrderTrackingModal
        order={trackingOrder}
        open={!!trackingOrder}
        onClose={() => setTrackingOrder(null)}
      />

      <DeleteAccountModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
      />

      <style>{`
        .acct-shell {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 2rem;
          align-items: start;
        }

        .acct-sidebar {
          padding: 1.5rem;
          position: sticky;
          top: 6rem;
          min-width: 0;
        }

        .acct-user {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 1.25rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-light);
        }

        .acct-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, var(--color-beige), #fff);
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.2rem;
          color: var(--color-primary);
        }

        .acct-user-name {
          font-family: var(--font-display);
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .acct-user-meta {
          font-style: italic;
          font-size: 0.85rem;
          color: var(--color-muted);
        }

        .acct-nav {
          display: grid;
          gap: 0.3rem;
        }

        .acct-nav-btn {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--color-text);
          font-weight: 600;
          font-size: 0.9rem;
          text-align: left;
          white-space: nowrap;
        }

        .acct-nav-btn:hover:not(.active) {
          background: var(--color-beige-light);
        }

        .acct-nav-btn.active {
          background: var(--color-primary);
          color: #fff;
        }

        .acct-nav-footer {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-light);
          display: grid;
          gap: 0.6rem;
        }

        .acct-logout-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: transparent;
          color: #a94442;
          font-weight: 600;
          font-size: 0.9rem;
          text-align: left;
        }

        .acct-delete-btn {
          background: transparent;
          color: #9ca3af;
          text-align: left;
          font-size: 0.8rem;
        }

        .acct-main {
          min-width: 0;
        }

        .acct-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-bottom: 1.75rem;
        }

        .acct-stat-card {
          padding: 1.1rem;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .acct-stat-value {
          font-family: var(--font-display);
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--color-primary);
        }

        .acct-stat-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--color-muted);
          font-weight: 600;
        }

        .acct-dash-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 1.75rem;
          align-items: start;
        }

        .acct-side-stack {
          display: grid;
          gap: 1.25rem;
        }

        .acct-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 0.85rem;
        }

        .acct-link-btn {
          background: transparent;
          color: var(--color-primary);
          font-weight: 600;
          font-size: 0.85rem;
          flex-shrink: 0;
        }

        .acct-order-row {
          padding: 1rem;
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .acct-order-thumb {
          width: 72px;
          height: 72px;
          border-radius: 10px;
          object-fit: cover;
          flex-shrink: 0;
        }

        .acct-order-track-btn {
          margin-left: auto;
        }

        .acct-form {
          display: grid;
          gap: 1rem;
          max-width: 420px;
        }

        .acct-field {
          display: grid;
          gap: 0.35rem;
        }

        .acct-field span:first-child {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .acct-field input {
          width: 100%;
          padding: 0.75rem;
          border-radius: 8px;
          border: 1px solid var(--border);
          font-size: 1rem;
        }

        .acct-field-note {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }

        @media (max-width: 899px) {
          .acct-shell {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }

          .acct-sidebar {
            position: static;
            padding: 1rem;
          }

          .acct-user {
            margin-bottom: 0.85rem;
            padding-bottom: 0.85rem;
          }

          .acct-nav {
            display: flex;
            overflow-x: auto;
            gap: 0.5rem;
            padding-bottom: 0.2rem;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }

          .acct-nav::-webkit-scrollbar {
            display: none;
          }

          .acct-nav-btn {
            flex-shrink: 0;
          }

          .acct-nav-footer {
            margin-top: 0.85rem;
            padding-top: 0.85rem;
            display: flex;
            flex-direction: row;
            gap: 1.25rem;
          }

          .acct-dash-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .acct-stats {
            gap: 0.6rem;
          }

          .acct-stat-card {
            padding: 0.85rem;
          }

          .acct-stat-value {
            font-size: 1.3rem;
          }

          .acct-order-row {
            padding: 0.85rem;
          }

          .acct-order-track-btn {
            margin-left: 0;
            width: 100%;
          }
        }

        .acct-tracker-row {
          display: flex;
          justify-content: space-between;
          position: relative;
          margin-bottom: 2rem;
        }

        .acct-tracker-line-bg {
          position: absolute;
          top: 20px;
          left: 0;
          right: 0;
          height: 2px;
          background: #e5e7eb;
          z-index: 0;
        }

        .acct-tracker-line-fill {
          position: absolute;
          top: 20px;
          left: 0;
          height: 2px;
          background: var(--color-primary);
          z-index: 1;
          transition: width 0.3s ease;
        }

        .acct-tracker-step {
          position: relative;
          z-index: 2;
          text-align: center;
          flex: 1;
          min-width: 0;
          padding: 0 2px;
        }

        .acct-tracker-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 0.5rem;
        }

        .acct-tracker-label {
          font-size: 0.75rem;
          font-weight: 600;
          line-height: 1.25;
        }

        @media (max-width: 480px) {
          .acct-tracker-line-bg,
          .acct-tracker-line-fill {
            top: 14px;
          }

          .acct-tracker-circle {
            width: 28px;
            height: 28px;
            margin-bottom: 0.35rem;
          }

          .acct-tracker-circle svg {
            width: 12px;
            height: 12px;
          }

          .acct-tracker-label {
            font-size: 0.6rem;
            word-break: break-word;
          }
        }

        .order-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        @media (max-width: 600px) {
          .order-detail-grid { grid-template-columns: 1fr; gap: 1.25rem; }
        }
      `}</style>
    </>
  );
}
