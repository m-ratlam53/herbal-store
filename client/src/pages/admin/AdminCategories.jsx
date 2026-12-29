import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import ImageInput from '../../components/admin/ImageInput.jsx';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', image: { url: '', public_id: '' }, isActive: true });

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/api/categories');
      setCategories(data);
    } catch (err) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.image.url) return toast.error('Name and Image are required');

    try {
      if (editingId) {
        await api.put(`/api/admin/categories/${editingId}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/api/admin/categories', form);
        toast.success('Category created');
      }
      setForm({ name: '', image: { url: '', public_id: '' }, isActive: true });
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const deleteCat = async (id) => {
    if (!confirm('Are you sure? This will delete the category.')) return;
    try {
      await api.delete(`/api/admin/categories/${id}`);
      toast.success('Deleted');
      fetchCategories();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const move = async (index, direction) => {
    const newCats = [...categories];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newCats.length) return;

    [newCats[index], newCats[targetIndex]] = [newCats[targetIndex], newCats[index]];
    
    const payload = newCats.map((cat, i) => ({ _id: cat._id, displayOrder: i }));
    
    try {
      await api.put('/api/admin/categories/reorder', { categories: payload });
      setCategories(newCats);
    } catch (err) {
      toast.error('Reorder failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Helmet><title>Admin — Categories</title></Helmet>
      <h1>Category Management</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        <div className="card-surface" style={{ padding: '1.5rem' }}>
          <h3>{editingId ? 'Edit Category' : 'Add New Category'}</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <input
              placeholder="Category Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
            />
            <ImageInput
              label="Category Image"
              value={form.image.url}
              onChange={(url) => setForm(prev => ({ ...prev, image: { ...prev.image, url } }))}
              onUpload={(data) => setForm(prev => ({ ...prev, image: { url: data.url, public_id: data.public_id || '' } }))}
              previewHeight={120}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
              Active Visibility
            </label>
            <button className="btn btn-primary">{editingId ? 'Update' : 'Create'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', image: { url: '', public_id: '' }, isActive: true }); }} className="btn btn-outline">Cancel</button>}
          </form>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem' }}>
          <h3>All Categories</h3>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {categories.map((cat, i) => (
              <div key={cat._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px' }}>
                <img src={cat.image?.url} alt={cat.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{cat.name}</div>
                  <div style={{ fontSize: '12px', color: cat.isActive ? 'green' : 'red' }}>{cat.isActive ? 'Visible' : 'Hidden'}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                  <button onClick={() => move(i, 1)} disabled={i === categories.length - 1}>↓</button>
                  <button onClick={() => { setEditingId(cat._id); setForm({ name: cat.name, image: cat.image || { url: '', public_id: '' }, isActive: cat.isActive }); }}>Edit</button>
                  <button onClick={() => deleteCat(cat._id)} style={{ color: 'red' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
