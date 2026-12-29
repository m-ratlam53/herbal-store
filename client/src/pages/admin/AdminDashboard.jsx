import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { getDashboard, getAllOrders, getInventory } from '../../services/adminService.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getDashboard().then(({ data }) => setStats(data)).catch(() => setStats(null));
    getAllOrders().then(({ data }) => setOrders((data.orders || []).slice(0, 6))).catch(() => setOrders([]));
    getInventory().then(({ data }) => setInventory(data.slice(0, 5))).catch(() => setInventory([]));
  }, []);

  const chartData = stats?.salesByDay
    ? Object.entries(stats.salesByDay).map(([date, total]) => ({ date: date.slice(5), total }))
    : [];

  return (
    <>
      <Helmet>
        <title>Admin — Garden Overview</title>
      </Helmet>
      <div>
        <h1 style={{ marginTop: 0 }}>Garden Overview</h1>
        <p className="text-muted">Cultivating growth since your last visit.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card-surface" style={{ padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              Total Revenue
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{formatCurrency(stats?.revenue || 0)}</div>
          </div>
          <div className="card-surface" style={{ padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              Orders
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.orderCount ?? '—'}</div>
          </div>
          <div className="card-surface" style={{ padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              Products
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.productCount ?? '—'}</div>
          </div>
          <div className="card-surface" style={{ padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              Customers
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.customerCount ?? '—'}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div className="card-surface" style={{ padding: '1rem', height: 300 }}>
            <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Revenue Harvest</div>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" />
                <YAxis hide />
                <Tooltip />
                <Bar dataKey="total" fill="#6B8F3E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card-surface" style={{ padding: '1rem', background: 'var(--color-primary)', color: '#fff' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Stock Vitality</div>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {inventory.length > 0 ? (
                inventory.map((p) => (
                  <p key={p._id} style={{ opacity: 0.9, margin: 0, fontSize: '0.9rem' }}>
                    {p.name} — <span style={{ fontWeight: 700, color: '#ffeb3b' }}>{p.stock} left</span>
                  </p>
                ))
              ) : (
                <p style={{ opacity: 0.7, fontStyle: 'italic' }}>All stock levels healthy.</p>
              )}
            </div>
            <button 
              type="button" 
              className="btn" 
              onClick={() => navigate('/admin/products')}
              style={{ marginTop: '1rem', background: '#fff', color: 'var(--color-primary)', width: '100%', fontSize: '0.85rem' }}
            >
              Manage Collection
            </button>
          </div>
        </div>
        <div className="card-surface" style={{ padding: '1rem', marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <strong>Recent Orders</strong>
            <Link to="/admin/orders" className="text-muted" style={{ textDecoration: 'none' }}>View Entire Registry →</Link>
          </div>
          <div style={{ fontSize: '0.85rem', padding: '0.5rem', background: '#f0ede4', borderRadius: 8, marginBottom: '0.75rem' }}>
            System healthy. Next harvest scheduled in 2h.
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: 320 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--color-muted)' }}>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Stage</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                  <td style={{ padding: '0.5rem 0' }}>#{String(o._id).slice(-6)}</td>
                  <td>{o.user?.name || '—'}</td>
                  <td>{formatCurrency(o.totalAmount)}</td>
                  <td>{o.orderStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </>
  );
}

