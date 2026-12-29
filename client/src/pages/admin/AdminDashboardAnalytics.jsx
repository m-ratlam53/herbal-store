import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { getAnalytics } from '../../services/adminService.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

function KpiCard({ label, value, hint }) {
  return (
    <div className="card-surface" style={{ padding: '1rem' }}>
      <div className="text-muted" style={{ fontSize: '0.8rem' }}>{label}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{value}</div>
      {hint && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>{hint}</div>}
    </div>
  );
}

export default function AdminDashboardAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then(({ data }) => setData(data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis;
  const chartData = data?.charts?.last30Days || [];
  const topProducts = data?.tables?.topProducts || [];
  const topCategories = data?.tables?.topCategories || [];
  const recentOrders = data?.tables?.recentOrders || [];

  return (
    <>
      <Helmet><title>Admin — Analytics</title></Helmet>
      <div>
        <h1 style={{ marginTop: 0 }}>Analytics</h1>
        <p className="text-muted">Revenue, orders and customer insight at a glance.</p>

        {loading ? (
          <p>Loading analytics…</p>
        ) : !kpis ? (
          <p>Unable to load analytics data.</p>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <KpiCard label="Revenue Today" value={formatCurrency(kpis.revenueToday)} />
              <KpiCard label="Revenue This Month" value={formatCurrency(kpis.revenueMonth)} />
              <KpiCard label="Orders Today" value={kpis.ordersToday} />
              <KpiCard label="Orders This Month" value={kpis.ordersMonth} />
              <KpiCard label="Customers" value={kpis.customerCount} />
              <KpiCard label="Newsletter Subscribers" value={kpis.newsletterCount} />
              <KpiCard label="Unread Messages" value={kpis.unreadMessages} />
              <KpiCard label="Avg. Order Value" value={formatCurrency(kpis.avgOrderValue)} />
              <KpiCard label="Repeat Customers" value={`${kpis.repeatCustomerPct ?? 0}%`} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="card-surface" style={{ padding: '1rem', height: 320 }}>
                <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Revenue — Last 30 Days</div>
                <ResponsiveContainer width="100%" height="85%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Line type="monotone" dataKey="revenue" stroke="#6B8F3E" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="card-surface" style={{ padding: '1rem', height: 320 }}>
                <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Orders — Last 30 Days</div>
                <ResponsiveContainer width="100%" height="85%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#2D5016" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="card-surface" style={{ padding: '1rem' }}>
                <strong>Top Products</strong>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginTop: '0.75rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: 'var(--color-muted)' }}>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.length === 0 ? (
                      <tr><td colSpan={3} style={{ padding: '0.75rem 0', color: 'var(--color-text-muted)' }}>No data yet</td></tr>
                    ) : topProducts.map((p) => (
                      <tr key={p._id} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                        <td style={{ padding: '0.4rem 0' }}>{p.name}</td>
                        <td>{p.totalQuantity}</td>
                        <td>{formatCurrency(p.totalRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="card-surface" style={{ padding: '1rem' }}>
                <strong>Top Categories</strong>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginTop: '0.75rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: 'var(--color-muted)' }}>
                      <th>Category</th>
                      <th>Qty</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCategories.length === 0 ? (
                      <tr><td colSpan={3} style={{ padding: '0.75rem 0', color: 'var(--color-text-muted)' }}>No data yet</td></tr>
                    ) : topCategories.map((c) => (
                      <tr key={c._id} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                        <td style={{ padding: '0.4rem 0', textTransform: 'capitalize' }}>{String(c._id).replace(/-/g, ' ')}</td>
                        <td>{c.totalQuantity}</td>
                        <td>{formatCurrency(c.totalRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card-surface" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <strong>Recent Orders</strong>
                <Link to="/admin/orders" className="text-muted" style={{ fontSize: '0.85rem' }}>View All →</Link>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: 'var(--color-muted)' }}>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr><td colSpan={4} style={{ padding: '0.75rem 0', color: 'var(--color-text-muted)' }}>No orders yet</td></tr>
                  ) : recentOrders.map((o) => (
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
          </>
        )}
      </div>
    </>
  );
}
