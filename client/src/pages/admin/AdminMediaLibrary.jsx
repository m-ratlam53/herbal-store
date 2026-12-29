import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getMedia, uploadMedia, updateMedia, deleteMedia } from '../../services/adminService.js';

const PAGE_SIZE = 24;

function formatBytes(bytes) {
  if (!bytes) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(1)} ${units[i]}`;
}

function PreviewModal({ item, onClose, onSave }) {
  const [title, setTitle] = useState(item.title || '');
  const [alt, setAlt] = useState(item.alt || '');
  const [tags, setTags] = useState((item.tags || []).join(', '));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(item._id, { title, alt, tags });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '16px', maxWidth: 720, width: '100%',
          maxHeight: '90vh', overflowY: 'auto', display: 'grid',
          gridTemplateColumns: 'minmax(0,1fr)', gap: '1rem', padding: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Image Details</h3>
          <button onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}>✕</button>
        </div>
        <img src={item.url} alt={item.alt || ''} style={{ width: '100%', maxHeight: 360, objectFit: 'contain', borderRadius: '8px', background: '#f8fafc' }} />
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-light)' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Alt Text</label>
            <input value={alt} onChange={(e) => setAlt(e.target.value)} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-light)' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Tags (comma-separated)</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-light)' }} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'grid', gap: '0.25rem' }}>
            <span>Folder: {item.folder}</span>
            <span>Dimensions: {item.width && item.height ? `${item.width} × ${item.height}` : '—'}</span>
            <span>Size: {formatBytes(item.bytes)}</span>
            <span>Used in: {item.usageCount || 0} place(s)</span>
            <span>Uploaded by: {item.uploadedBy?.name || '—'}</span>
          </div>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMediaLibrary() {
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('');
  const [previewItem, setPreviewItem] = useState(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getMedia({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        folder: folder || undefined,
      });
      setItems(data.items || []);
      setPages(data.pages || 1);
      setFolders(data.folders || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, folder]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    for (const file of files) {
      const formData = new FormData();
      formData.append('image', file);
      const tid = toast.loading(`Uploading ${file.name}...`);
      try {
        await uploadMedia(formData);
        toast.success('Uploaded!', { id: tid });
      } catch {
        toast.error(`Failed to upload ${file.name}`, { id: tid });
      }
    }
    setPage(1);
    fetchMedia();
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.title || item.publicId}"? This cannot be undone.`)) return;
    const tid = toast.loading('Deleting...');
    try {
      await deleteMedia(item.publicId);
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      toast.success('Deleted', { id: tid });
    } catch {
      toast.error('Delete failed', { id: tid });
    }
  };

  const handleSaveMeta = async (id, data) => {
    try {
      await updateMedia(id, data);
      toast.success('Updated');
      fetchMedia();
    } catch {
      toast.error('Failed to update');
      throw new Error('update failed');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  return (
    <>
      <Helmet><title>Admin — Media Library</title></Helmet>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Media Library</h1>
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Upload Images
          <input type="file" multiple onChange={handleUpload} accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: 'none' }} />
        </label>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="search"
          placeholder="Search by title, alt text, or tag..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ flex: '1 1 240px', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}
        />
        <select
          value={folder}
          onChange={(e) => { setFolder(e.target.value); setPage(1); }}
          style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}
        >
          <option value="">All Folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="card-surface" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>Loading…</div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖼️</div>
            <p>No images found. Try a different search or upload new images.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem' }}>
              {items.map((img) => (
                <div key={img._id} style={{ border: '1px solid var(--border-light)', borderRadius: '12px', overflow: 'hidden', background: '#fff' }}>
                  <div
                    style={{ aspectRatio: '1/1', background: '#f8fafc', position: 'relative', cursor: 'pointer' }}
                    onClick={() => setPreviewItem(img)}
                  >
                    <img src={img.url} alt={img.alt || ''} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {img.usageCount > 0 && (
                      <span style={{ position: 'absolute', bottom: '0.5rem', left: '0.5rem', background: 'rgba(0,0,0,0.65)', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px' }}>
                        Used ×{img.usageCount}
                      </span>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(img); }}
                      aria-label="Delete image"
                      style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', padding: '4px 8px', background: 'rgba(255,255,255,0.9)', borderRadius: '4px', color: 'red', border: 'none', cursor: 'pointer' }}
                    >
                      🗑️
                    </button>
                  </div>
                  <div style={{ padding: '0.75rem', display: 'grid', gap: '0.4rem' }}>
                    <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={img.title}>
                      {img.title || 'Untitled'}
                    </p>
                    <button
                      onClick={() => copyUrl(img.url)}
                      style={{ width: '100%', fontSize: '11px', padding: '0.5rem', borderRadius: '6px', background: 'var(--color-beige)', border: 'none', cursor: 'pointer' }}
                    >
                      Copy URL
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <span style={{ alignSelf: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  Page {page} of {pages}
                </span>
                <button className="btn btn-outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {previewItem && (
        <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} onSave={handleSaveMeta} />
      )}
    </>
  );
}
