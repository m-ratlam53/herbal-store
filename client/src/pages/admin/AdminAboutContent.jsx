import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

const INPUT = { width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' };
const TEXTAREA = { ...INPUT, minHeight: '100px' };
const SMALL_INPUT = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' };

const DEFAULTS = {
  hero: { headline: '', subheadline: '' },
  origin: { headline: '', body: '' },
  sourcing: { headline: '', body: '', regions: [] },
  craftsmanship: { headline: '', body: '', certifications: [] },
  values: [],
};

export default function AdminAboutContent() {
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(DEFAULTS);

  useEffect(() => {
    api.get('/api/about-content')
      .then(({ data }) => {
        const merged = { ...DEFAULTS };
        Object.keys(DEFAULTS).forEach((k) => {
          if (data[k] !== undefined && data[k] !== null && typeof data[k] === 'object' && !Array.isArray(data[k])) {
            merged[k] = { ...DEFAULTS[k], ...data[k] };
          } else if (data[k] !== undefined) {
            merged[k] = data[k];
          }
        });
        setContent(merged);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    try {
      await api.put('/api/admin/about-content', content);
      toast.success('About page content updated');
    } catch {
      toast.error('Failed to save about content');
    }
  };

  const updateSection = (section, field, value) =>
    setContent(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));

  const updateRegion = (i, field, value) => {
    const regions = [...(content.sourcing?.regions || [])];
    regions[i] = { ...regions[i], [field]: value };
    setContent(prev => ({ ...prev, sourcing: { ...prev.sourcing, regions } }));
  };

  const addRegion = () => setContent(prev => ({
    ...prev,
    sourcing: { ...prev.sourcing, regions: [...(prev.sourcing?.regions || []), { botanical: '', region: '', note: '' }] }
  }));

  const removeRegion = (i) => {
    const regions = [...(content.sourcing?.regions || [])];
    regions.splice(i, 1);
    setContent(prev => ({ ...prev, sourcing: { ...prev.sourcing, regions } }));
  };

  const updateCert = (i, value) => {
    const certs = [...(content.craftsmanship?.certifications || [])];
    certs[i] = value;
    setContent(prev => ({ ...prev, craftsmanship: { ...prev.craftsmanship, certifications: certs } }));
  };

  const addCert = () => setContent(prev => ({
    ...prev,
    craftsmanship: { ...prev.craftsmanship, certifications: [...(prev.craftsmanship?.certifications || []), ''] }
  }));

  const removeCert = (i) => {
    const certs = [...(content.craftsmanship?.certifications || [])];
    certs.splice(i, 1);
    setContent(prev => ({ ...prev, craftsmanship: { ...prev.craftsmanship, certifications: certs } }));
  };

  const updateValue = (i, field, value) => {
    const values = [...(content.values || [])];
    values[i] = { ...values[i], [field]: value };
    setContent(prev => ({ ...prev, values }));
  };

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Helmet><title>Admin — About Page Content</title></Helmet>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>About Page Content</h1>
        <button onClick={save} className="btn btn-primary">Save Changes</button>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Hero Section</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Headline</label>
              <input value={content.hero?.headline || ''} onChange={e => updateSection('hero', 'headline', e.target.value)} style={INPUT} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Subheadline</label>
              <textarea value={content.hero?.subheadline || ''} onChange={e => updateSection('hero', 'subheadline', e.target.value)} style={TEXTAREA} />
            </div>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Brand Origin</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Headline</label>
              <input value={content.origin?.headline || ''} onChange={e => updateSection('origin', 'headline', e.target.value)} style={INPUT} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Body (use \\n\\n for paragraph breaks)</label>
              <textarea value={content.origin?.body || ''} onChange={e => updateSection('origin', 'body', e.target.value)} style={{ ...TEXTAREA, minHeight: '140px' }} />
            </div>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Sourcing Philosophy</h2>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Headline</label>
              <input value={content.sourcing?.headline || ''} onChange={e => updateSection('sourcing', 'headline', e.target.value)} style={INPUT} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Body</label>
              <textarea value={content.sourcing?.body || ''} onChange={e => updateSection('sourcing', 'body', e.target.value)} style={TEXTAREA} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', margin: 0, fontWeight: 600 }}>Sourcing Regions</h3>
            <button onClick={addRegion} className="btn btn-outline" style={{ fontSize: '12px' }}>+ Add Region</button>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {(content.sourcing?.regions || []).map((r, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: '0.75rem', alignItems: 'end', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Botanical</label>
                  <input value={r.botanical} onChange={e => updateRegion(i, 'botanical', e.target.value)} style={SMALL_INPUT} placeholder="Ashwagandha" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Region</label>
                  <input value={r.region} onChange={e => updateRegion(i, 'region', e.target.value)} style={SMALL_INPUT} placeholder="Manasa, Madhya Pradesh" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Note</label>
                  <input value={r.note} onChange={e => updateRegion(i, 'note', e.target.value)} style={SMALL_INPUT} placeholder="Harvested at 18-month root maturity..." />
                </div>
                <button onClick={() => removeRegion(i)} style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px', paddingBottom: '0.4rem' }}>Remove</button>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Craftsmanship</h2>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Headline</label>
              <input value={content.craftsmanship?.headline || ''} onChange={e => updateSection('craftsmanship', 'headline', e.target.value)} style={INPUT} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Body</label>
              <textarea value={content.craftsmanship?.body || ''} onChange={e => updateSection('craftsmanship', 'body', e.target.value)} style={{ ...TEXTAREA, minHeight: '140px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', margin: 0, fontWeight: 600 }}>Certification Badges</h3>
            <button onClick={addCert} className="btn btn-outline" style={{ fontSize: '12px' }}>+ Add Badge</button>
          </div>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {(content.craftsmanship?.certifications || []).map((cert, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-muted)', fontSize: '13px', minWidth: 20 }}>#{i + 1}</span>
                <input value={cert} onChange={e => updateCert(i, e.target.value)} style={{ ...SMALL_INPUT, flex: 1 }} placeholder="FSSAI Licensed" />
                <button onClick={() => removeCert(i)} style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px' }}>Remove</button>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Core Values</h2>
            <button
              onClick={() => setContent(prev => ({ ...prev, values: [...(prev.values || []), { title: '', description: '' }] }))}
              className="btn btn-outline" style={{ fontSize: '12px' }}
            >
              + Add Value
            </button>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {(content.values || []).map((v, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '1rem', alignItems: 'start', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Title</label>
                  <input value={v.title} onChange={e => updateValue(i, 'title', e.target.value)} style={SMALL_INPUT} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Description</label>
                  <textarea value={v.description} onChange={e => updateValue(i, 'description', e.target.value)} style={{ ...SMALL_INPUT, minHeight: '60px' }} />
                </div>
                <button
                  onClick={() => {
                    const vals = [...(content.values || [])];
                    vals.splice(i, 1);
                    setContent(prev => ({ ...prev, values: vals }));
                  }}
                  style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px', paddingTop: '1.8rem' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}
