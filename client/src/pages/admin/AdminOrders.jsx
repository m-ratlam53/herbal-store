import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getAllOrders, updateOrderStatus, addTracking, exportOrdersCSV, bulkUpdateOrderStatus, refundOrder } from '../../services/adminService.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Modal from '../../components/ui/Modal.jsx';

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const paymentBadge = (o) => {
  if (o.paymentMethod === 'cod') return { label: 'COD', bg: '#f1f5f9', color: '#475569' };
  if (o.paymentResult?.refund_id) return { label: 'REFUNDED', bg: '#ede9fe', color: '#7c3aed' };
  if (o.paymentResult?.refund_error) return { label: 'REFUND FAILED', bg: '#fee2e2', color: '#dc2626' };
  if (o.isPaid) return { label: 'PAID', bg: '#dcfce7', color: '#16a34a' };
  return { label: 'UNPAID', bg: '#fef3c7', color: '#b45309' };
};

const isRefundable = (o) => o.isPaid && o.paymentMethod !== 'cod' && !o.paymentResult?.refund_id;

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailOrder, setDetailOrder] = useState(null);

  const load = () => getAllOrders().then(({ data }) => setOrders(data.orders || []));

  useEffect(() => {
    load();
  }, []);

  const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  const filtered =
    filter === 'all' ? orders : orders.filter((o) => o.orderStatus === filter);

  const changeStatus = async (id, orderStatus) => {
    try {
      await updateOrderStatus(id, orderStatus);
      toast.success('Updated');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  const track = async (id) => {
    const trackingNumber = prompt('Enter Tracking Number:');
    if (trackingNumber === null) return;
    try {
      await addTracking(id, trackingNumber);
      toast.success('Tracking saved');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  const handleRefund = async (id) => {
    if (!confirm('Issue a full refund for this order via Razorpay? This cannot be undone.')) return;
    try {
      await refundOrder(id);
      toast.success('Refund issued');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    }
  };

  const handleBulkStatus = async (status) => {
    if (!selectedIds.length) return;
    if (!confirm(`Update ${selectedIds.length} orders to ${status}?`)) return;
    try {
      await bulkUpdateOrderStatus(selectedIds, status);
      toast.success('Bulk update successful');
      setSelectedIds([]);
      load();
    } catch {
      toast.error('Bulk update failed');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) setSelectedIds([]);
    else setSelectedIds(filtered.map(o => o._id));
  };

  const handleExport = async () => {
    try {
      const { data } = await exportOrdersCSV();
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Orders exported successfully`);
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin — Orders</title>
      </Helmet>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>Botanical Orders</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={handleExport} className="btn btn-outline" style={{ fontSize: '13px' }}>
            📥 Export CSV
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '13px',
                fontWeight: 600,
                background: filter === f ? 'var(--color-primary)' : '#fff',
                color: filter === f ? '#fff' : 'var(--color-text)',
                border: '1px solid var(--border)',
                textTransform: 'capitalize'
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {selectedIds.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--color-beige-light)', padding: '0.5rem 1rem', borderRadius: 'var(--radius)' }}>
            <span style={{ fontSize: '13px', fontWeight: 700 }}>{selectedIds.length} SELECTED</span>
            <select 
              onChange={(e) => handleBulkStatus(e.target.value)}
              style={{ padding: '0.4rem', fontSize: '12px', borderRadius: '4px' }}
              value=""
            >
              <option value="" disabled>Bulk Action: Update Status</option>
              {statuses.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="card-surface" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: 600 }}>
          <thead>
            <tr style={{ textAlign: 'left', background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>
                <input type="checkbox" checked={selectedIds.length === filtered.length && filtered.length > 0} onChange={toggleSelectAll} />
              </th>
              <th style={{ padding: '1rem' }}>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>TOTAL</th>
              <th>PAYMENT</th>
              <th>STATUS</th>
              <th>TRACKING</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '1rem' }}>
                  <input type="checkbox" checked={selectedIds.includes(o._id)} onChange={() => toggleSelect(o._id)} />
                </td>
                <td style={{ fontWeight: 600 }}>#{String(o._id).slice(-6)}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{o.shippingAddress?.fullName || 'N/A'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{o.user?.email}</div>
                </td>
                <td style={{ fontWeight: 700 }}>{formatCurrency(o.totalAmount)}</td>
                <td>
                  <span
                    title={o.paymentResult?.refund_error || undefined}
                    style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: paymentBadge(o).bg,
                      color: paymentBadge(o).color,
                    }}
                  >
                    {paymentBadge(o).label}
                  </span>
                </td>
                <td>
                  <select
                    value={o.orderStatus} 
                    onChange={(e) => changeStatus(o._id, e.target.value)}
                    style={{ 
                      padding: '0.4rem', 
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600,
                      background: '#f1f5f9',
                      border: 'none'
                    }}
                  >
                    {statuses.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </td>
                <td>
                  {o.trackingNumber ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '12px', fontFamily: 'monospace' }}>{o.trackingNumber}</span>
                      <button onClick={() => track(o._id)} style={{ background: 'none', color: 'var(--color-primary)', fontSize: '11px' }}>Edit</button>
                    </div>
                  ) : (
                    <button onClick={() => track(o._id)} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '11px' }}>+ Add</button>
                  )}
                </td>
                <td style={{ paddingRight: '1rem', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                    {isRefundable(o) && (
                      <button
                        onClick={() => handleRefund(o._id)}
                        style={{ background: 'none', color: '#dc2626', fontWeight: 600, fontSize: '0.85rem' }}
                      >
                        {o.paymentResult?.refund_error ? 'Retry Refund' : 'Issue Refund'}
                      </button>
                    )}
                    <button onClick={() => setDetailOrder(o)} style={{ background: 'none', color: 'var(--color-primary)', fontWeight: 600 }}>View Details</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title="Order Details" wide>
        {detailOrder && (
          <div style={{ padding: '1rem 0' }}>
            <div style={{ overflowX: 'auto', marginBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', padding: '0 1rem', minWidth: 340 }}>
              <div style={{ position: 'absolute', top: 12, left: '1rem', right: '1rem', height: '2px', background: '#e2e8f0', zIndex: 0 }} />
              {statusSteps.map((s, i) => {
                const isDone = statusSteps.indexOf(detailOrder.orderStatus) >= i;
                return (
                  <div key={s} style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <div style={{ 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      background: isDone ? 'var(--color-primary)' : '#fff', 
                      border: '2px solid var(--color-primary)',
                      margin: '0 auto 0.5rem'
                    }} />
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: isDone ? 'var(--color-primary)' : '#94a3b8' }}>{s}</span>
                  </div>
                );
              })}
            </div>
            </div>

            <div className="order-detail-grid">
              <div>
                <h4 style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>SHIPPING ADDRESS</h4>
                <p style={{ fontSize: '14px', lineHeight: 1.6 }}>
                  <strong>{detailOrder.shippingAddress?.fullName}</strong><br />
                  {detailOrder.shippingAddress?.line1}<br />
                  {detailOrder.shippingAddress?.city}, {detailOrder.shippingAddress?.state} - {detailOrder.shippingAddress?.pincode}<br />
                  Phone: {detailOrder.shippingAddress?.phone}
                </p>
              </div>
              <div>
                <h4 style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>ITEMS</h4>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {(detailOrder.orderItems || []).map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                      <span>{item.name} x {item.quantity} {item.variant && `(${item.variant})`}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', marginTop: '0.75rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                    <span>TOTAL</span>
                    <span>{formatCurrency(detailOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>PAYMENT</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '14px' }}>
                  <span>
                    Method: <strong style={{ textTransform: 'uppercase' }}>{detailOrder.paymentMethod}</strong>
                  </span>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: paymentBadge(detailOrder).bg,
                      color: paymentBadge(detailOrder).color,
                    }}
                  >
                    {paymentBadge(detailOrder).label}
                  </span>
                  {detailOrder.paymentResult?.refund_id && (
                    <span className="text-muted" style={{ fontSize: '12px' }}>
                      Refund ID: {detailOrder.paymentResult.refund_id}
                    </span>
                  )}
                  {detailOrder.paymentResult?.refund_error && (
                    <span style={{ fontSize: '12px', color: '#dc2626' }}>
                      Last error: {detailOrder.paymentResult.refund_error}
                    </span>
                  )}
                  {isRefundable(detailOrder) && (
                    <button
                      onClick={() => { handleRefund(detailOrder._id); setDetailOrder(null); }}
                      className="btn"
                      style={{ background: '#dc2626', padding: '0.4rem 0.9rem', fontSize: '12px' }}
                    >
                      {detailOrder.paymentResult?.refund_error ? 'Retry Refund' : 'Issue Refund'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <style>{`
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
