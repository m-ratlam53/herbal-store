import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchMessages = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/contact', {
        params: { page: p, limit: 20 },
      });
      setMessages(data.contacts || []);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMessages(1); }, [fetchMessages]);

  const markRead = async (id) => {
    try {
      await api.put(`/api/contact/${id}/read`, {});
      setMessages(prev => prev.map(m => m._id === id ? { ...m, isRead: true } : m));
      if (selected?._id === id) setSelected(prev => ({ ...prev, isRead: true }));
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const deleteMessage = async (id) => {
    if (!confirm('Delete this message permanently?')) return;
    try {
      await api.delete(`/api/contact/${id}`);
      toast.success('Message deleted');
      setMessages(prev => prev.filter(m => m._id !== id));
      if (selected?._id === id) setSelected(null);
    } catch {
      toast.error('Failed to delete message');
    }
  };

  const openMessage = async (msg) => {
    setSelected(msg);
    if (!msg.isRead) markRead(msg._id);
  };

  const filtered = messages.filter(m => {
    const matchesFilter = filter === 'all' || (filter === 'unread' && !m.isRead) || (filter === 'read' && m.isRead);
    const q = search.toLowerCase();
    const matchesSearch = !q || m.name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q) || m.subject?.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const unreadCount = messages.filter(m => !m.isRead).length;

  return (
    <>
      <Helmet><title>Admin — Contact Messages</title></Helmet>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Contact Messages</h1>
          <p style={{ margin: '0.3rem 0 0', fontSize: '13px', color: 'var(--color-muted)' }}>
            {total} total · {unreadCount} unread
          </p>
        </div>
        <button onClick={() => fetchMessages(page)} className="btn btn-outline" style={{ fontSize: '12px' }}>
          Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.4fr' : '1fr', gap: '1.5rem', alignItems: 'start' }}>

        <div className="card-surface" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email or subject..."
              style={{ flex: 1, minWidth: 180, padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px' }}
            />
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              {['all', 'unread', 'read'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '0.5rem 0.9rem',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    background: filter === f ? 'var(--color-primary)' : '#f1f5f9',
                    color: filter === f ? '#fff' : 'var(--color-text)',
                    textTransform: 'capitalize',
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-muted)' }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-muted)' }}>No messages found.</div>
          ) : (
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {filtered.map(m => (
                <div
                  key={m._id}
                  onClick={() => openMessage(m)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '8px',
                    border: `1px solid ${selected?._id === m._id ? 'var(--color-primary)' : 'var(--border-light)'}`,
                    cursor: 'pointer',
                    background: selected?._id === m._id ? 'rgba(27,67,50,0.04)' : '#fff',
                    transition: 'all 0.15s',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        {!m.isRead && (
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--color-primary)', flexShrink: 0, display: 'inline-block' }} />
                        )}
                        <span style={{ fontWeight: m.isRead ? 500 : 700, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {m.name}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {m.subject}
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--color-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {formatDate(m.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pages > 1 && (
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.25rem' }}>
              <button onClick={() => fetchMessages(page - 1)} disabled={page <= 1} className="btn btn-outline" style={{ fontSize: '12px', padding: '0.4rem 0.75rem' }}>Prev</button>
              <span style={{ padding: '0.4rem 0.75rem', fontSize: '12px', color: 'var(--color-muted)' }}>{page} / {pages}</span>
              <button onClick={() => fetchMessages(page + 1)} disabled={page >= pages} className="btn btn-outline" style={{ fontSize: '12px', padding: '0.4rem 0.75rem' }}>Next</button>
            </div>
          )}
        </div>

        {selected && (
          <div className="card-surface" style={{ padding: '2rem', position: 'sticky', top: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.1rem' }}>{selected.subject}</h2>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-muted)' }}>{formatDate(selected.createdAt)}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {!selected.isRead && (
                  <button onClick={() => markRead(selected._id)} className="btn btn-outline" style={{ fontSize: '12px', padding: '0.4rem 0.85rem' }}>
                    Mark Read
                  </button>
                )}
                <button onClick={() => deleteMessage(selected._id)} style={{ background: 'none', color: 'red', fontWeight: 700, fontSize: '12px', padding: '0.4rem 0.5rem' }}>
                  Delete
                </button>
                <button onClick={() => setSelected(null)} style={{ background: 'none', color: 'var(--color-muted)', fontWeight: 700, fontSize: '16px', padding: '0.2rem 0.5rem' }}>
                  ×
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px', marginBottom: '1.25rem' }}>
              <div>
                <p style={{ margin: '0 0 0.2rem', fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>From</p>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>{selected.name}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 0.2rem', fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</p>
                <a href={`mailto:${selected.email}`} style={{ fontSize: '14px', color: 'var(--color-primary)', fontWeight: 500 }}>{selected.email}</a>
              </div>
              {selected.phone && (
                <div>
                  <p style={{ margin: '0 0 0.2rem', fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</p>
                  <p style={{ margin: 0, fontSize: '14px' }}>{selected.phone}</p>
                </div>
              )}
              <div>
                <p style={{ margin: '0 0 0.2rem', fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</p>
                <span style={{ fontSize: '12px', fontWeight: 700, color: selected.isRead ? 'var(--color-muted)' : 'var(--color-primary)' }}>
                  {selected.isRead ? 'Read' : '● Unread'}
                </span>
              </div>
            </div>

            <div>
              <p style={{ margin: '0 0 0.75rem', fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Message</p>
              <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '1.25rem', fontSize: '14px', lineHeight: 1.7, whiteSpace: 'pre-wrap', color: 'var(--color-text)' }}>
                {selected.message}
              </div>
            </div>

            <a
              href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
              className="btn btn-primary"
              style={{ display: 'block', textAlign: 'center', marginTop: '1.25rem', textDecoration: 'none' }}
            >
              Reply via Email
            </a>
          </div>
        )}
      </div>
    </>
  );
}
