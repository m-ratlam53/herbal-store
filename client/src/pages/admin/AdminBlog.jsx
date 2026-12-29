import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { getAllBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost } from '../../services/adminService.js';

const CATEGORIES = ['HERBAL TIPS', 'WELLNESS', 'SKINCARE', 'RECIPES', 'AYURVEDA', 'NEWS'];

const EMPTY_FORM = {
  title: '',
  excerpt: '',
  content: '',
  author: 'Store Editor',
  category: 'HERBAL TIPS',
  published: false,
  coverImage: { url: '', public_id: '' },
  seo: { metaTitle: '', metaDescription: '' },
};

function BlogForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const setSeo = (key, val) => setForm((f) => ({ ...f, seo: { ...f.seo, [key]: val } }));

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append('image', file);
    setUploading(true);
    const toastId = toast.loading('Uploading cover image…');
    try {
      const { data: res } = await api.post('/api/admin/media/upload', data);
      set('coverImage', { url: res.url, public_id: res.public_id });
      toast.success('Cover uploaded', { id: toastId });
    } catch {
      toast.error('Upload failed', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.65rem 0.85rem',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    fontSize: '0.9rem',
    background: '#fff',
    color: 'var(--color-text)',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 700,
    marginBottom: '0.4rem',
    color: 'var(--color-text)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <label style={labelStyle}>Title *</label>
        <input
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Post title…"
          required
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <label style={labelStyle}>Author</label>
          <input
            value={form.author}
            onChange={(e) => set('author', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            style={inputStyle}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label style={labelStyle}>Excerpt</label>
        <textarea
          value={form.excerpt}
          onChange={(e) => set('excerpt', e.target.value)}
          placeholder="Short summary shown on blog listing…"
          rows={2}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <div>
        <label style={labelStyle}>Content * (HTML supported)</label>
        <textarea
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          placeholder="<p>Write your post content here…</p>"
          rows={12}
          required
          style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }}
        />
      </div>

      <div>
        <label style={labelStyle}>Cover Image</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {form.coverImage?.url && (
            <img
              src={form.coverImage.url}
              alt="Cover preview"
              style={{ width: 80, height: 54, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }}
            />
          )}
          <label style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.55rem 1rem',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            background: '#f8fafc',
            fontWeight: 600,
          }}>
            {uploading ? 'Uploading…' : form.coverImage?.url ? 'Change Image' : 'Upload Cover'}
            <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          {form.coverImage?.url && (
            <button
              type="button"
              onClick={() => set('coverImage', { url: '', public_id: '' })}
              style={{ background: 'none', color: '#ef4444', fontSize: '0.8rem', fontWeight: 700 }}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <details style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1rem' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', userSelect: 'none' }}>
          SEO Settings (optional)
        </summary>
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <label style={labelStyle}>Meta Title</label>
            <input
              value={form.seo?.metaTitle || ''}
              onChange={(e) => setSeo('metaTitle', e.target.value)}
              placeholder="Overrides post title in search results"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Meta Description</label>
            <textarea
              value={form.seo?.metaDescription || ''}
              onChange={(e) => setSeo('metaDescription', e.target.value)}
              placeholder="150–160 chars shown under the link in Google"
              rows={2}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
            <p style={{ fontSize: '11px', color: 'var(--color-muted)', margin: '0.25rem 0 0' }}>
              {(form.seo?.metaDescription || '').length}/160 characters
            </p>
          </div>
        </div>
      </details>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <label style={{ ...labelStyle, margin: 0, cursor: 'pointer', userSelect: 'none' }}>
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => set('published', e.target.checked)}
            style={{ marginRight: '0.4rem', width: 16, height: 16, cursor: 'pointer' }}
          />
          Publish immediately
        </label>
        <span style={{ fontSize: '12px', color: form.published ? '#16a34a' : 'var(--color-muted)', fontWeight: 600 }}>
          {form.published ? '● LIVE' : '○ Draft'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
        <button type="button" onClick={onCancel} style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', border: '1px solid var(--border)', background: '#fff', fontWeight: 600, cursor: 'pointer' }}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
          style={{ padding: '0.65rem 1.5rem' }}
        >
          {saving ? 'Saving…' : initial?._id ? 'Update Post' : 'Create Post'}
        </button>
      </div>
    </form>
  );
}

export default function AdminBlog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [editing, setEditing] = useState(null);
  const [previewPost, setPreviewPost] = useState(null);

  const load = () => {
    setLoading(true);
    getAllBlogPosts({ limit: 100 })
      .then(({ data }) => setPosts(data.posts || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    try {
      await createBlogPost(form);
      toast.success('Post created');
      setView('list');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create post');
      throw e;
    }
  };

  const handleUpdate = async (form) => {
    try {
      await updateBlogPost(editing._id, form);
      toast.success('Post updated');
      setView('list');
      setEditing(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update post');
      throw e;
    }
  };

  const handleDelete = async (post) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await deleteBlogPost(post._id);
      toast.success('Post deleted');
      load();
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleTogglePublish = async (post) => {
    try {
      await updateBlogPost(post._id, { published: !post.published });
      toast.success(post.published ? 'Post unpublished' : 'Post published');
      load();
    } catch {
      toast.error('Failed to update publish status');
    }
  };

  const startEdit = (post) => {
    setEditing(post);
    setView('edit');
  };

  const cancelForm = () => {
    setView('list');
    setEditing(null);
  };

  const badgeStyle = (published) => ({
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: 100,
    fontSize: '11px',
    fontWeight: 700,
    background: published ? '#dcfce7' : '#f1f5f9',
    color: published ? '#16a34a' : '#64748b',
  });

  if (view === 'new') {
    return (
      <>
        <Helmet><title>Admin — New Blog Post</title></Helmet>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <button onClick={cancelForm} style={{ background: 'none', color: 'var(--color-muted)', fontSize: '1.2rem' }}>←</button>
          <h1 style={{ margin: 0 }}>New Blog Post</h1>
        </div>
        <div className="card-surface" style={{ padding: '2rem', maxWidth: 860 }}>
          <BlogForm onSave={handleCreate} onCancel={cancelForm} />
        </div>
      </>
    );
  }

  if (view === 'edit' && editing) {
    return (
      <>
        <Helmet><title>Admin — Edit: {editing.title}</title></Helmet>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <button onClick={cancelForm} style={{ background: 'none', color: 'var(--color-muted)', fontSize: '1.2rem' }}>←</button>
          <h1 style={{ margin: 0 }}>Edit Post</h1>
          <span style={badgeStyle(editing.published)}>{editing.published ? 'LIVE' : 'DRAFT'}</span>
        </div>
        <div className="card-surface" style={{ padding: '2rem', maxWidth: 860 }}>
          <BlogForm initial={editing} onSave={handleUpdate} onCancel={cancelForm} />
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>Admin — Blog</title></Helmet>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Journal Posts</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-muted)', fontSize: '0.9rem' }}>
            {posts.length} post{posts.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button onClick={() => setView('new')} className="btn btn-primary" style={{ gap: '0.5rem' }}>
          + New Post
        </button>
      </div>

      <div className="card-surface" style={{ padding: '1.25rem' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-muted)', padding: '2rem' }}>Loading posts…</p>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-muted)' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>No posts yet</p>
            <button onClick={() => setView('new')} className="btn btn-primary">Write your first post</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 120px 100px 160px',
              gap: '1rem',
              padding: '0.5rem 0.75rem',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--color-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              borderBottom: '2px solid var(--border-light)',
            }}>
              <span>TITLE</span>
              <span>CATEGORY</span>
              <span>STATUS</span>
              <span style={{ textAlign: 'right' }}>ACTIONS</span>
            </div>

            {posts.map((post) => (
              <div
                key={post._id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 120px 100px 160px',
                  gap: '1rem',
                  padding: '0.85rem 0.75rem',
                  borderBottom: '1px solid var(--border-light)',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text)' }}>
                    {post.title}
                  </p>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '11px', color: 'var(--color-muted)' }}>
                    {post.slug} · {new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{post.category}</span>

                <span style={badgeStyle(post.published)}>
                  {post.published ? 'LIVE' : 'DRAFT'}
                </span>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => handleTogglePublish(post)}
                    title={post.published ? 'Unpublish' : 'Publish'}
                    style={{
                      padding: '0.35rem 0.65rem',
                      border: '1px solid var(--border)',
                      borderRadius: '6px',
                      background: '#fff',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: post.published ? '#ca8a04' : '#16a34a',
                    }}
                  >
                    {post.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => startEdit(post)}
                    title="Edit"
                    style={{ padding: '0.35rem 0.65rem', border: '1px solid var(--border)', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(post)}
                    title="Delete"
                    style={{ padding: '0.35rem 0.65rem', border: '1px solid #fca5a5', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '11px', fontWeight: 700, color: '#ef4444' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
