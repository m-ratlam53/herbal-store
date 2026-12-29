import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../../services/adminService.js';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    storeName: '',
    storeEmail: '',
    storePhone: '',
    whatsappNumber: '',
    freeShippingThreshold: 720,
    standardShippingCharge: 60,
    expressShippingCharge: 120,
    codEnabled: false,
    instagramHandle: '',
    fssaiNumber: '',
    gstNumber: '',
    branding: {
      logo: { url: '', public_id: '' },
      primaryColor: '#2D5016'
    }
  });

  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({
    code: '', discountValue: 5, discountType: 'percentage',
    minOrderAmount: 0, maxDiscount: '', usageLimit: '', expiresAt: '',
  });
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setPwSubmitting(true);
    try {
      await api.put('/api/auth/me/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password updated successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setPwSubmitting(false);
    }
  };

  const fetchData = async () => {
    try {
      const [settingsRes, couponsRes] = await Promise.all([
        api.get('/api/settings'),
        getCoupons()
      ]);
      if (settingsRes.data) setSettings(settingsRes.data);
      if (couponsRes.data) setCoupons(couponsRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const saveSettings = async () => {
    try {
      const { coupons: _, ...settingsToSave } = settings;
      await api.put('/api/admin/settings', settingsToSave);
      toast.success('Settings updated');
      
      if (settings.branding?.primaryColor) {
        document.documentElement.style.setProperty('--color-primary', settings.branding.primaryColor);
      }
    } catch (err) {
      toast.error('Failed to update settings');
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    const toastId = toast.loading('Uploading logo...');
    try {
      const { data } = await api.post('/api/admin/media/upload', formData);
      setSettings(prev => ({
        ...prev,
        branding: {
          ...prev.branding,
          logo: { url: data.url, public_id: data.public_id }
        }
      }));
      toast.success('Logo uploaded', { id: toastId });
    } catch (err) {
      toast.error('Logo upload failed', { id: toastId });
    }
  };

  const buildCouponPayload = (fields) => {
    const payload = {
      code: fields.code,
      discountType: fields.discountType,
      discountValue: Number(fields.discountValue),
      minOrderAmount: Number(fields.minOrderAmount) || 0,
    };
    if (fields.maxDiscount) payload.maxDiscount = Number(fields.maxDiscount);
    if (fields.usageLimit)  payload.usageLimit  = Number(fields.usageLimit);
    if (fields.expiresAt)   payload.expiresAt   = new Date(fields.expiresAt).toISOString();
    return payload;
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!newCoupon.code) return;
    try {
      await createCoupon(buildCouponPayload(newCoupon));
      toast.success('Coupon created');
      setNewCoupon({ code: '', discountValue: 5, discountType: 'percentage', minOrderAmount: 0, maxDiscount: '', usageLimit: '', expiresAt: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleSaveEditCoupon = async (e) => {
    e.preventDefault();
    if (!editingCoupon) return;
    try {
      await updateCoupon(editingCoupon._id, buildCouponPayload(editingCoupon));
      toast.success('Coupon updated');
      setEditingCoupon(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update coupon');
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!confirm('Delete this coupon? This cannot be undone.')) return;
    try {
      await deleteCoupon(id);
      toast.success('Coupon deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete coupon');
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      await updateCoupon(coupon._id, { isActive: !coupon.isActive });
      toast.success(coupon.isActive ? 'Coupon deactivated' : 'Coupon activated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update coupon');
    }
  };

  const startEditCoupon = (coupon) => {
    setEditingCoupon({
      ...coupon,
      maxDiscount: coupon.maxDiscount ?? '',
      usageLimit:  coupon.usageLimit  ?? '',
      expiresAt:   coupon.expiresAt   ? coupon.expiresAt.split('T')[0] : '',
    });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Helmet>
        <title>Admin — Settings</title>
      </Helmet>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>Store Settings</h1>
        <button onClick={saveSettings} className="btn btn-primary">Save Settings</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>General Configuration</h2>
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Store Name</label>
              <input
                value={settings.storeName}
                onChange={e => setSettings({ ...settings, storeName: e.target.value })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Store Email</label>
                <input
                  type="email"
                  value={settings.storeEmail}
                  onChange={e => setSettings({ ...settings, storeEmail: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Store Phone</label>
                <input
                  value={settings.storePhone}
                  onChange={e => setSettings({ ...settings, storePhone: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>WhatsApp Number (91...)</label>
                <input
                  value={settings.whatsappNumber}
                  onChange={e => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Free Shipping Threshold (₹)</label>
                <input
                  type="number"
                  value={settings.freeShippingThreshold}
                  onChange={e => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Business Details & Shipping</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Instagram Handle</label>
              <input
                value={settings.instagramHandle}
                onChange={e => setSettings({ ...settings, instagramHandle: e.target.value })}
                placeholder="your-handle"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
              <p style={{ fontSize: '11px', color: 'var(--color-muted)', margin: '0.3rem 0 0' }}>Without the @ symbol</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>FSSAI License Number</label>
              <input
                value={settings.fssaiNumber}
                onChange={e => setSettings({ ...settings, fssaiNumber: e.target.value })}
                placeholder="00000000000000"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>GSTIN (optional)</label>
              <input
                value={settings.gstNumber}
                onChange={e => setSettings({ ...settings, gstNumber: e.target.value })}
                placeholder="Leave blank if not applicable"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Standard Shipping Charge (₹)</label>
              <input
                type="number"
                value={settings.standardShippingCharge}
                onChange={e => setSettings({ ...settings, standardShippingCharge: Number(e.target.value) })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
              <p style={{ fontSize: '11px', color: 'var(--color-muted)', margin: '0.3rem 0 0' }}>Applied when order is below the free shipping threshold</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Express Shipping Charge (₹)</label>
              <input
                type="number"
                value={settings.expressShippingCharge}
                onChange={e => setSettings({ ...settings, expressShippingCharge: Number(e.target.value) })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={settings.codEnabled}
                  onChange={e => setSettings({ ...settings, codEnabled: e.target.checked })}
                />
                <span>
                  <span style={{ fontWeight: 600 }}>Enable Cash on Delivery</span>
                  <p style={{ fontSize: '11px', color: 'var(--color-muted)', margin: '0.2rem 0 0' }}>
                    When off, checkout only offers online payment. Turn this on when you're ready to accept COD orders.
                  </p>
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Brand Identity</h2>
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Store Logo</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', overflow: 'hidden' }}>
                  {settings.branding?.logo?.url ? (
                    <img src={settings.branding.logo.url} alt="Logo Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  ) : (
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>No Logo</span>
                  )}
                </div>
                <input type="file" onChange={handleLogoUpload} accept="image/*" style={{ fontSize: '12px' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Primary Brand Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input
                  type="color"
                  value={settings.branding?.primaryColor || '#2D5016'}
                  onChange={e => setSettings({
                    ...settings,
                    branding: { ...settings.branding, primaryColor: e.target.value }
                  })}
                  style={{ width: '50px', height: '50px', padding: '0', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                />
                <input
                  type="text"
                  value={settings.branding?.primaryColor || '#2D5016'}
                  onChange={e => setSettings({
                    ...settings,
                    branding: { ...settings.branding, primaryColor: e.target.value }
                  })}
                  style={{ width: '100px', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px' }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Change Password</h2>
          <form onSubmit={handleChangePassword} style={{ display: 'grid', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
                autoComplete="current-password"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>New Password</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
                autoComplete="new-password"
                minLength={8}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', boxSizing: 'border-box' }}
              />
              <p style={{ fontSize: '11px', color: 'var(--color-muted)', margin: '0.3rem 0 0' }}>Minimum 8 characters</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '0.5rem', fontWeight: 600 }}>Confirm New Password</label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                required
                autoComplete="new-password"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={pwSubmitting}
                style={{ padding: '0.75rem 1.5rem', opacity: pwSubmitting ? 0.65 : 1 }}
              >
                {pwSubmitting ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        <div className="card-surface" style={{ padding: '2rem', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Coupons &amp; Discounts</h2>

          {editingCoupon && (
            <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>Edit Coupon: {editingCoupon.code}</h3>
              <form onSubmit={handleSaveEditCoupon} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Code</label>
                  <input value={editingCoupon.code} onChange={e => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Type</label>
                  <select value={editingCoupon.discountType} onChange={e => setEditingCoupon({ ...editingCoupon, discountType: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>
                    {editingCoupon.discountType === 'percentage' ? 'Discount %' : 'Discount ₹'}
                  </label>
                  <input type="number" min="0" value={editingCoupon.discountValue} onChange={e => setEditingCoupon({ ...editingCoupon, discountValue: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Min Order (₹)</label>
                  <input type="number" min="0" value={editingCoupon.minOrderAmount} onChange={e => setEditingCoupon({ ...editingCoupon, minOrderAmount: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Max Discount (₹) <span style={{ fontWeight: 400, opacity: 0.6 }}>optional cap</span></label>
                  <input type="number" min="0" value={editingCoupon.maxDiscount} onChange={e => setEditingCoupon({ ...editingCoupon, maxDiscount: e.target.value })} placeholder="No cap" style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Usage Limit <span style={{ fontWeight: 400, opacity: 0.6 }}>optional</span></label>
                  <input type="number" min="1" value={editingCoupon.usageLimit} onChange={e => setEditingCoupon({ ...editingCoupon, usageLimit: e.target.value })} placeholder="Unlimited" style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Expiry Date <span style={{ fontWeight: 400, opacity: 0.6 }}>optional</span></label>
                  <input type="date" value={editingCoupon.expiresAt} onChange={e => setEditingCoupon({ ...editingCoupon, expiresAt: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
                  <button type="button" onClick={() => setEditingCoupon(null)} style={{ padding: '0.55rem 1rem', border: '1px solid var(--border)', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 1.25rem' }}>Save Changes</button>
                </div>
              </form>
            </div>
          )}

          <details style={{ marginBottom: '1.5rem', border: '1px solid var(--border-light)', borderRadius: '8px' }}>
            <summary style={{ padding: '0.75rem 1rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', userSelect: 'none' }}>
              + Create New Coupon
            </summary>
            <form onSubmit={handleAddCoupon} style={{ padding: '1rem', borderTop: '1px solid var(--border-light)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Code *</label>
                <input placeholder="WELCOME10" value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} required style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Type *</label>
                <select value={newCoupon.discountType} onChange={e => setNewCoupon({ ...newCoupon, discountType: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {newCoupon.discountType === 'percentage' ? 'Discount %' : 'Discount ₹'} *
                </label>
                <input type="number" min="0" value={newCoupon.discountValue} onChange={e => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Min Order (₹)</label>
                <input type="number" min="0" value={newCoupon.minOrderAmount} onChange={e => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Max Discount (₹) <span style={{ fontWeight: 400, opacity: 0.6 }}>cap</span></label>
                <input type="number" min="0" value={newCoupon.maxDiscount} onChange={e => setNewCoupon({ ...newCoupon, maxDiscount: e.target.value })} placeholder="No cap" style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Usage Limit <span style={{ fontWeight: 400, opacity: 0.6 }}>optional</span></label>
                <input type="number" min="1" value={newCoupon.usageLimit} onChange={e => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })} placeholder="Unlimited" style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '0.3rem' }}>Expiry Date <span style={{ fontWeight: 400, opacity: 0.6 }}>optional</span></label>
                <input type="date" value={newCoupon.expiresAt} onChange={e => setNewCoupon({ ...newCoupon, expiresAt: e.target.value })} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border)', boxSizing: 'border-box' }} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>Create Coupon</button>
              </div>
            </form>
          </details>

          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 80px 100px 120px', gap: '0.5rem', padding: '0.4rem 0.75rem', fontSize: '10px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border-light)' }}>
              <span>Code</span><span>Discount</span><span>Min / Limits</span><span>Used</span><span>Status</span><span style={{ textAlign: 'right' }}>Actions</span>
            </div>
            {coupons.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.9rem', padding: '2rem' }}>No coupons yet. Create one above.</p>
            ) : (
              coupons.map((c) => {
                const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date();
                const usagePct = c.usageLimit ? Math.round((c.usedCount / c.usageLimit) * 100) : null;
                return (
                  <div key={c._id} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 80px 100px 120px', gap: '0.5rem', padding: '0.75rem', borderBottom: '1px solid var(--border-light)', alignItems: 'center', opacity: (!c.isActive || isExpired) ? 0.6 : 1 }}>
                    <div>
                      <span style={{ fontWeight: 800, fontSize: '13px', fontFamily: 'monospace', letterSpacing: '0.04em' }}>{c.code}</span>
                      {isExpired && <span style={{ marginLeft: 6, fontSize: '10px', background: '#fee2e2', color: '#dc2626', borderRadius: 4, padding: '1px 5px', fontWeight: 700 }}>EXPIRED</span>}
                      {c.expiresAt && !isExpired && (
                        <p style={{ margin: '2px 0 0', fontSize: '10px', color: 'var(--color-muted)' }}>
                          Exp: {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                        </p>
                      )}
                    </div>
                    <div style={{ fontSize: '13px' }}>
                      <strong>{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</strong>
                      {c.maxDiscount && c.discountType === 'percentage' && (
                        <span style={{ fontSize: '11px', color: 'var(--color-muted)', display: 'block' }}>max ₹{c.maxDiscount}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                      {c.minOrderAmount > 0 ? `Min ₹${c.minOrderAmount}` : 'No min'}
                      {c.usageLimit && <span style={{ display: 'block' }}>Limit: {c.usageLimit}</span>}
                    </div>
                    <div style={{ fontSize: '12px' }}>
                      <strong>{c.usedCount || 0}</strong>
                      {c.usageLimit && (
                        <span style={{ display: 'block', fontSize: '10px', color: usagePct >= 90 ? '#ef4444' : 'var(--color-muted)' }}>
                          / {c.usageLimit} ({usagePct}%)
                        </span>
                      )}
                    </div>
                    <div>
                      <button
                        onClick={() => handleToggleCoupon(c)}
                        disabled={isExpired}
                        style={{
                          padding: '3px 10px',
                          borderRadius: 100,
                          fontSize: '11px',
                          fontWeight: 700,
                          border: 'none',
                          cursor: isExpired ? 'default' : 'pointer',
                          background: c.isActive && !isExpired ? '#dcfce7' : '#f1f5f9',
                          color: c.isActive && !isExpired ? '#16a34a' : '#64748b',
                        }}
                      >
                        {isExpired ? 'EXPIRED' : c.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => startEditCoupon(c)}
                        style={{ padding: '0.3rem 0.6rem', border: '1px solid var(--border)', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCoupon(c._id)}
                        style={{ padding: '0.3rem 0.6rem', border: '1px solid #fca5a5', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '11px', fontWeight: 700, color: '#ef4444' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}

