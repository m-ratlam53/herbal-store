import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import ImageInput from '../../components/admin/ImageInput.jsx';

const INPUT = { width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' };
const SMALL_INPUT = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' };

const TABS = [
  { id: 'announcement',   label: 'Announcement' },
  { id: 'hero',           label: 'Hero Banner' },
  { id: 'sections',       label: 'Sections' },
  { id: 'why-choose-us',  label: 'Why Choose Us' },
  { id: 'testimonials',   label: 'Testimonials' },
  { id: 'brand-story',    label: 'Brand Story' },
  { id: 'coming-soon',    label: 'Coming Soon' },
  { id: 'footer',         label: 'Footer' },
];

const WHY_CHOOSE_US_ICONS = ['leaf', 'herb', 'shield', 'seedling', 'sun', 'gem'];

const DEFAULTS = {
  announcementBar: { messages: ['', '', ''], isActive: true },
  heroBanner: {
    headline: '', subheadline: '',
    ctaPrimaryText: '', ctaPrimaryLink: '',
    ctaSecondaryText: '', ctaSecondaryLink: '',
    backgroundImage: '',
  },
  sections: {
    showCategories: true, showBestsellers: true,
    showBrandStory: true, showTestimonials: true,
    headings: { categories: '', bestsellers: '', brandStory: '', testimonials: '' },
    layout: { bestsellersMaxItems: 8, bestsellersPerRow: 4 },
  },
  testimonials: [],
  whyChooseUs: [],
  certifications: [],
  brandStory: { body: '', image: '' },
  comingSoonProducts: [],
  footer: {
    tagline: '', exploreLinks: [], trustItems: [],
    copyrightText: '', madeInText: '',
  },
};

export default function AdminSiteContent() {
  const [activeTab, setActiveTab] = useState('announcement');
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(DEFAULTS);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/api/site-content');
        if (data) {
          const merged = { ...DEFAULTS };
          Object.keys(DEFAULTS).forEach((k) => {
            if (data[k] !== undefined && data[k] !== null && typeof data[k] === 'object' && !Array.isArray(data[k])) {
              merged[k] = { ...DEFAULTS[k], ...data[k] };
            } else if (data[k] !== undefined) {
              merged[k] = data[k];
            }
          });
          setContent(merged);
        }
      } catch (err) {
        console.error('Error fetching site content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const save = async () => {
    try {
      await api.put('/api/admin/site-content', content);
      toast.success('Site content updated');
    } catch {
      toast.error('Failed to update site content');
    }
  };

  const updateNested = (parent, field, value) =>
    setContent(prev => ({ ...prev, [parent]: { ...prev[parent], [field]: value } }));

  const updateSectionHeading = (field, value) =>
    setContent(prev => ({
      ...prev,
      sections: { ...prev.sections, headings: { ...prev.sections.headings, [field]: value } },
    }));

  const updateSectionLayout = (field, value) =>
    setContent(prev => ({
      ...prev,
      sections: { ...prev.sections, layout: { ...prev.sections.layout, [field]: value } },
    }));

  const updateArrayItem = (key, index, field, value) =>
    setContent(prev => {
      const arr = [...(prev[key] || [])];
      arr[index] = { ...arr[index], [field]: value };
      return { ...prev, [key]: arr };
    });

  const addArrayItem = (key, template) =>
    setContent(prev => ({ ...prev, [key]: [...(prev[key] || []), template] }));

  const removeArrayItem = (key, index) =>
    setContent(prev => {
      const arr = [...(prev[key] || [])];
      arr.splice(index, 1);
      return { ...prev, [key]: arr };
    });

  const updateCertification = (index, value) =>
    setContent(prev => {
      const arr = [...(prev.certifications || [])];
      arr[index] = value;
      return { ...prev, certifications: arr };
    });

  const addCertification = () =>
    setContent(prev => ({ ...prev, certifications: [...(prev.certifications || []), ''] }));

  const removeCertification = (index) =>
    setContent(prev => {
      const arr = [...(prev.certifications || [])];
      arr.splice(index, 1);
      return { ...prev, certifications: arr };
    });

  const updateFooterLink = (index, field, value) =>
    setContent(prev => {
      const arr = [...(prev.footer.exploreLinks || [])];
      arr[index] = { ...arr[index], [field]: value };
      return { ...prev, footer: { ...prev.footer, exploreLinks: arr } };
    });

  const addFooterLink = () =>
    setContent(prev => ({
      ...prev,
      footer: { ...prev.footer, exploreLinks: [...(prev.footer.exploreLinks || []), { name: '', to: '' }] },
    }));

  const removeFooterLink = (index) =>
    setContent(prev => {
      const arr = [...(prev.footer.exploreLinks || [])];
      arr.splice(index, 1);
      return { ...prev, footer: { ...prev.footer, exploreLinks: arr } };
    });

  const updateTrustItem = (index, value) =>
    setContent(prev => {
      const arr = [...(prev.footer.trustItems || [])];
      arr[index] = value;
      return { ...prev, footer: { ...prev.footer, trustItems: arr } };
    });

  const addTrustItem = () =>
    setContent(prev => ({
      ...prev,
      footer: { ...prev.footer, trustItems: [...(prev.footer.trustItems || []), ''] },
    }));

  const removeTrustItem = (index) =>
    setContent(prev => {
      const arr = [...(prev.footer.trustItems || [])];
      arr.splice(index, 1);
      return { ...prev, footer: { ...prev.footer, trustItems: arr } };
    });

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Helmet><title>Admin — Site Content</title></Helmet>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>Site Content Control</h1>
        <button onClick={save} className="btn btn-primary">Save Changes</button>
      </div>

      <div className="card-surface" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-light)', marginBottom: '2rem' }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1rem',
                background: 'none',
                color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-muted)',
                fontWeight: 600,
                borderBottom: activeTab === tab.id ? '2px solid var(--color-primary)' : '2px solid transparent',
                textTransform: 'uppercase',
                fontSize: '11px',
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '0 1rem 1rem' }}>

          {activeTab === 'announcement' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={content.announcementBar.isActive}
                  onChange={e => updateNested('announcementBar', 'isActive', e.target.checked)}
                />
                Show Announcement Bar
              </label>
              {content.announcementBar.messages.map((msg, i) => (
                <div key={i}>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Message {i + 1}</label>
                  <input
                    value={msg}
                    onChange={e => {
                      const newMsgs = [...content.announcementBar.messages];
                      newMsgs[i] = e.target.value;
                      updateNested('announcementBar', 'messages', newMsgs);
                    }}
                    style={INPUT}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'hero' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Headline</label>
                <input value={content.heroBanner.headline} onChange={e => updateNested('heroBanner', 'headline', e.target.value)} style={INPUT} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Subheadline</label>
                <textarea value={content.heroBanner.subheadline} onChange={e => updateNested('heroBanner', 'subheadline', e.target.value)} style={{ ...INPUT, minHeight: '80px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Primary CTA Text</label>
                <input value={content.heroBanner.ctaPrimaryText} onChange={e => updateNested('heroBanner', 'ctaPrimaryText', e.target.value)} style={INPUT} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Primary CTA Link</label>
                <input value={content.heroBanner.ctaPrimaryLink} onChange={e => updateNested('heroBanner', 'ctaPrimaryLink', e.target.value)} style={INPUT} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Secondary CTA Text</label>
                <input value={content.heroBanner.ctaSecondaryText} onChange={e => updateNested('heroBanner', 'ctaSecondaryText', e.target.value)} style={INPUT} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Secondary CTA Link</label>
                <input value={content.heroBanner.ctaSecondaryLink} onChange={e => updateNested('heroBanner', 'ctaSecondaryLink', e.target.value)} style={INPUT} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <ImageInput
                  label="Background Image"
                  value={content.heroBanner.backgroundImage}
                  onChange={url => updateNested('heroBanner', 'backgroundImage', url)}
                  previewHeight={200}
                />
              </div>
            </div>
          )}

          {activeTab === 'sections' && (
            <div style={{ display: 'grid', gap: '2rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Section Visibility</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                  {Object.entries(content.sections).map(([key, val]) => {
                    if (typeof val !== 'boolean') return null;
                    return (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <input type="checkbox" checked={val} onChange={e => updateNested('sections', key, e.target.checked)} />
                        <span style={{ textTransform: 'capitalize' }}>{key.replace('show', 'Show ')}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Section Headings</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  {Object.entries(content.sections.headings || {}).map(([key, val]) => (
                    <div key={key}>
                      <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'capitalize' }}>{key} Heading</label>
                      <input value={val} onChange={e => updateSectionHeading(key, e.target.value)} style={INPUT} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Layout Controls</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Max Products in Bestsellers</label>
                    <input type="number" value={content.sections.layout?.bestsellersMaxItems || 8} onChange={e => updateSectionLayout('bestsellersMaxItems', parseInt(e.target.value))} style={INPUT} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Bestsellers Per Row</label>
                    <select value={content.sections.layout?.bestsellersPerRow || 4} onChange={e => updateSectionLayout('bestsellersPerRow', parseInt(e.target.value))} style={{ ...INPUT, background: '#fff' }}>
                      <option value={2}>2 Products</option>
                      <option value={3}>3 Products</option>
                      <option value={4}>4 Products</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'why-choose-us' && (
            <div style={{ display: 'grid', gap: '2.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Pillars</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '1rem' }}>
                  The cards shown in the "What Sets HerbStore Apart" homepage section. Leave empty to keep the current default cards.
                </p>
                <button
                  onClick={() => addArrayItem('whyChooseUs', { title: '', description: '', icon: 'leaf' })}
                  className="btn btn-outline"
                  style={{ marginBottom: '1.5rem', fontSize: '12px' }}
                >
                  + Add Pillar
                </button>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {(content.whyChooseUs || []).map((p, i) => (
                    <div key={i} style={{ padding: '1.5rem', border: '1px solid var(--border-light)', borderRadius: '12px', position: 'relative' }}>
                      <button onClick={() => removeArrayItem('whyChooseUs', i)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', color: 'red', fontWeight: 600, fontSize: '12px' }}>Delete</button>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Title</label>
                          <input value={p.title} onChange={e => updateArrayItem('whyChooseUs', i, 'title', e.target.value)} style={SMALL_INPUT} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Icon</label>
                          <select value={p.icon} onChange={e => updateArrayItem('whyChooseUs', i, 'icon', e.target.value)} style={{ ...SMALL_INPUT, background: '#fff', textTransform: 'capitalize' }}>
                            {WHY_CHOOSE_US_ICONS.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Description</label>
                          <textarea value={p.description} onChange={e => updateArrayItem('whyChooseUs', i, 'description', e.target.value)} style={{ ...SMALL_INPUT, minHeight: '60px' }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Certification Badges</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '1rem' }}>
                  The pill badges shown below the pillars (e.g. "FSSAI Certified"). Leave empty to keep the current defaults.
                </p>
                <button onClick={addCertification} className="btn btn-outline" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
                  + Add Badge
                </button>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {(content.certifications || []).map((cert, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <input value={cert} onChange={e => updateCertification(i, e.target.value)} style={SMALL_INPUT} placeholder="e.g. FSSAI Certified" />
                      <button onClick={() => removeCertification(i)} style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px', flexShrink: 0 }}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'testimonials' && (
            <div>
              <button onClick={() => addArrayItem('testimonials', { name: '', city: '', review: '', rating: 5 })} className="btn btn-outline" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
                + Add Testimonial
              </button>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {(content.testimonials || []).map((t, i) => (
                  <div key={i} style={{ padding: '1.5rem', border: '1px solid var(--border-light)', borderRadius: '12px', position: 'relative' }}>
                    <button onClick={() => removeArrayItem('testimonials', i)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', color: 'red', fontWeight: 600, fontSize: '12px' }}>Delete</button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Name</label>
                        <input value={t.name} onChange={e => updateArrayItem('testimonials', i, 'name', e.target.value)} style={SMALL_INPUT} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>City</label>
                        <input value={t.city} onChange={e => updateArrayItem('testimonials', i, 'city', e.target.value)} style={SMALL_INPUT} />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Review</label>
                        <textarea value={t.review} onChange={e => updateArrayItem('testimonials', i, 'review', e.target.value)} style={{ ...SMALL_INPUT, minHeight: '60px' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brand-story' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <p style={{ fontSize: '13px', color: 'var(--color-muted)', margin: 0 }}>
                The section heading is edited on the Sections tab, under Headings → Brand Story.
              </p>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Body</label>
                <textarea value={content.brandStory?.body || ''} onChange={e => updateNested('brandStory', 'body', e.target.value)} style={{ ...INPUT, minHeight: '120px' }} />
              </div>
              <div>
                <ImageInput
                  label="Image"
                  value={content.brandStory?.image || ''}
                  onChange={url => updateNested('brandStory', 'image', url)}
                />
              </div>
            </div>
          )}

          {activeTab === 'coming-soon' && (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
                Products teased in the Shop page before launch. ETA is a display string (e.g., "Q3 2025", "Coming August").
              </p>
              <button onClick={() => addArrayItem('comingSoonProducts', { name: '', category: '', eta: '' })} className="btn btn-outline" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
                + Add Product Teaser
              </button>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {(content.comingSoonProducts || []).map((p, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '1rem', alignItems: 'end', padding: '1rem', border: '1px solid var(--border-light)', borderRadius: '8px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Product Name</label>
                      <input value={p.name} onChange={e => updateArrayItem('comingSoonProducts', i, 'name', e.target.value)} style={SMALL_INPUT} placeholder="Moringa Powder" />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Category</label>
                      <input value={p.category} onChange={e => updateArrayItem('comingSoonProducts', i, 'category', e.target.value)} style={SMALL_INPUT} placeholder="Wellness" />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>ETA</label>
                      <input value={p.eta} onChange={e => updateArrayItem('comingSoonProducts', i, 'eta', e.target.value)} style={SMALL_INPUT} placeholder="Q3 2025" />
                    </div>
                    <button onClick={() => removeArrayItem('comingSoonProducts', i)} style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px', paddingBottom: '0.4rem' }}>Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'footer' && (
            <div style={{ display: 'grid', gap: '2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Tagline</label>
                <input
                  value={content.footer.tagline}
                  onChange={e => updateNested('footer', 'tagline', e.target.value)}
                  style={INPUT}
                  placeholder="Ancient herbal wisdom, thoughtfully crafted for modern living."
                />
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Explore Links</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '1rem' }}>
                  The "Explore" column in the footer. "Link" should be a site path (e.g. /shop).
                </p>
                <button onClick={addFooterLink} className="btn btn-outline" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
                  + Add Link
                </button>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {(content.footer.exploreLinks || []).map((link, i) => (
                    <div key={i} style={{ padding: '1.5rem', border: '1px solid var(--border-light)', borderRadius: '12px', position: 'relative' }}>
                      <button onClick={() => removeFooterLink(i)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', color: 'red', fontWeight: 600, fontSize: '12px' }}>Delete</button>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Label</label>
                          <input value={link.name} onChange={e => updateFooterLink(i, 'name', e.target.value)} style={SMALL_INPUT} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem' }}>Link</label>
                          <input value={link.to} onChange={e => updateFooterLink(i, 'to', e.target.value)} style={SMALL_INPUT} placeholder="/shop" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Trust Bar Items</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '1rem' }}>
                  The row of checkmark badges above the footer's bottom bar (e.g. "100% Natural Ingredients").
                </p>
                <button onClick={addTrustItem} className="btn btn-outline" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
                  + Add Trust Item
                </button>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {(content.footer.trustItems || []).map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <input value={item} onChange={e => updateTrustItem(i, e.target.value)} style={SMALL_INPUT} placeholder="e.g. FSSAI Certified" />
                      <button onClick={() => removeTrustItem(i)} style={{ background: 'none', color: 'red', fontWeight: 600, fontSize: '12px', flexShrink: 0 }}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Copyright Text</label>
                  <p style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '0.5rem' }}>
                    Shown after "© {new Date().getFullYear()}" — the year updates automatically.
                  </p>
                  <input
                    value={content.footer.copyrightText}
                    onChange={e => updateNested('footer', 'copyrightText', e.target.value)}
                    style={INPUT}
                    placeholder="HerbStore. All rights reserved."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>"Made In" Line</label>
                  <p style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '0.5rem' }}>
                    The small line beneath the copyright text.
                  </p>
                  <input
                    value={content.footer.madeInText}
                    onChange={e => updateNested('footer', 'madeInText', e.target.value)}
                    style={INPUT}
                    placeholder="Proudly made in India · 100% Natural · FSSAI Licensed"
                  />
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
