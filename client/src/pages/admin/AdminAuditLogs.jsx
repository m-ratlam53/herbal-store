import { useEffect, useState } from 'react';
import api from '../../services/api.js';

const ACTION_COLORS = {
  CREATE_PRODUCT:    '#2d7a2d',
  UPDATE_PRODUCT:    '#d4860b',
  DELETE_PRODUCT:    '#c0392b',
  CREATE_BLOG_POST:  '#2d7a2d',
  UPDATE_BLOG_POST:  '#d4860b',
  DELETE_BLOG_POST:  '#c0392b',
  CREATE_COUPON:     '#2d7a2d',
  UPDATE_COUPON:     '#d4860b',
  DELETE_COUPON:     '#c0392b',
  UPDATE_ORDER_STATUS: '#2563eb',
  UPDATE_SETTINGS:   '#7c3aed',
  UPDATE_SEARCH_SETTINGS: '#7c3aed',
};

function ActionBadge({ action }) {
  const color = ACTION_COLORS[action] || '#4A5568';
  return (
    <span style={{
      background: color + '18',
      color,
      border: `1px solid ${color}40`,
      borderRadius: 4,
      padding: '2px 8px',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.05em',
      fontFamily: 'monospace',
      whiteSpace: 'nowrap',
    }}>
      {action}
    </span>
  );
}

export default function AdminAuditLogs() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [filter,  setFilter]  = useState({ entityType: '', search: '' });

  const LIMIT = 25;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: LIMIT });
    if (filter.entityType) params.set('entityType', filter.entityType);
    api.get(`/api/admin/audit-logs?${params}`)
      .then(({ data }) => {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      })
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [page, filter.entityType]);

  const filteredLogs = filter.search
    ? logs.filter((l) =>
        l.action.includes(filter.search.toUpperCase()) ||
        l.entityType?.toLowerCase().includes(filter.search.toLowerCase()) ||
        l.adminEmail?.toLowerCase().includes(filter.search.toLowerCase())
      )
    : logs;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}>Audit Logs</h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: 'var(--color-muted)' }}>
            Immutable record of all admin mutations — {total.toLocaleString()} total entries
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input
          type="search"
          placeholder="Search action, entity, or admin email…"
          value={filter.search}
          onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
          style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.875rem', minWidth: 240 }}
        />
        <select
          value={filter.entityType}
          onChange={(e) => { setFilter((f) => ({ ...f, entityType: e.target.value })); setPage(1); }}
          style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.875rem', background: '#fff' }}
        >
          <option value="">All entity types</option>
          <option value="Product">Product</option>
          <option value="Blog">Blog</option>
          <option value="Coupon">Coupon</option>
          <option value="Order">Order</option>
          <option value="Settings">Settings</option>
          <option value="SearchSettings">SearchSettings</option>
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--border-light)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-muted)' }}>Loading audit logs…</div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-muted)' }}>No audit logs found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--border-light)' }}>
                {['Timestamp', 'Action', 'Entity', 'Admin', 'Details'].map((h) => (
                  <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 700, color: 'var(--color-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, i) => (
                <tr
                  key={log._id}
                  style={{
                    borderBottom: i < filteredLogs.length - 1 ? '1px solid var(--border-light)' : 'none',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-bg)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = ''; }}
                >
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-muted)', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                    {new Date(log.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <ActionBadge action={log.action} />
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{log.entityType}</span>
                    <br />
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', fontFamily: 'monospace' }}>
                      {String(log.entityId).slice(-8)}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text)' }}>
                    {log.adminEmail}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-muted)', fontSize: '0.8rem', maxWidth: 200 }}>
                    {log.action.startsWith('DELETE') && log.previousValue?.name && (
                      <span>Deleted: <strong>{log.previousValue.name}</strong></span>
                    )}
                    {log.action.startsWith('CREATE') && log.newValue?.name && (
                      <span>Created: <strong>{log.newValue.name}</strong></span>
                    )}
                    {log.action.startsWith('UPDATE') && log.newValue?.orderStatus && (
                      <span>Status → <strong>{log.newValue.orderStatus}</strong></span>
                    )}
                    {log.action.startsWith('UPDATE') && log.newValue?.name && !log.newValue?.orderStatus && (
                      <span>Updated: <strong>{log.newValue.name}</strong></span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem' }}>
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            style={{ padding: '0.4rem 0.85rem', borderRadius: 6, border: '1px solid var(--border)', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}
          >
            ← Prev
          </button>
          <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
            Page {page} of {pages}
          </span>
          <button
            disabled={page === pages}
            onClick={() => setPage((p) => p + 1)}
            style={{ padding: '0.4rem 0.85rem', borderRadius: 6, border: '1px solid var(--border)', background: '#fff', cursor: page === pages ? 'not-allowed' : 'pointer', opacity: page === pages ? 0.5 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
