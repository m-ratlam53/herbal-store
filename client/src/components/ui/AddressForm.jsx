import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '../../hooks/useToast';

const addressLabels = ['Home', 'Work', 'Other'];

const indianStates = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export default function AddressForm({ address, onSave, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: address || {},
  });
  const showToast = useToast();

  const onSubmit = async (data) => {
    try {
      await onSave(data);
      showToast.success(address ? 'Address updated' : 'Address added');
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address Label</label>
        <select
          {...register('label', { required: 'Label is required' })}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        >
          {addressLabels.map((label) => (
            <option key={label} value={label}>{label}</option>
          ))}
        </select>
        {errors.label && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.label.message}</span>}
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Full Name *</label>
        <input
          {...register('fullName', { required: 'Full name is required' })}
          placeholder="Enter your full name"
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        />
        {errors.fullName && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.fullName.message}</span>}
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone Number *</label>
        <input
          {...register('phone', { required: 'Phone number is required' })}
          placeholder="10-digit mobile number"
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        />
        {errors.phone && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.phone.message}</span>}
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address Line 1 *</label>
        <input
          {...register('line1', { required: 'Address is required' })}
          placeholder="House No., Building, Street"
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        />
        {errors.line1 && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.line1.message}</span>}
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address Line 2</label>
        <input
          {...register('line2')}
          placeholder="Landmark, Area (optional)"
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        />
      </div>

      <div className="addr-city-state-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>City *</label>
          <input
            {...register('city', { required: 'City is required' })}
            placeholder="City"
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              fontSize: '1rem',
            }}
          />
          {errors.city && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.city.message}</span>}
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>State *</label>
          <select
            {...register('state', { required: 'State is required' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              fontSize: '1rem',
              background: '#fff',
            }}
          >
            <option value="">Select State</option>
            {indianStates.map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          {errors.state && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.state.message}</span>}
        </div>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>PIN Code *</label>
        <input
          {...register('pincode', { required: 'PIN code is required' })}
          placeholder="6-digit PIN code"
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border)',
            fontSize: '1rem',
          }}
        />
        {errors.pincode && <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.pincode.message}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <input
          type="checkbox"
          id="isDefault"
          {...register('isDefault')}
          style={{ width: 18, height: 18 }}
        />
        <label htmlFor="isDefault" style={{ fontSize: '0.95rem' }}>Set as default address</label>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
          style={{ flex: 1 }}
        >
          {isSubmitting ? 'Saving...' : address ? 'Update Address' : 'Add Address'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn"
          style={{ background: 'var(--color-muted)', color: '#fff' }}
        >
          Cancel
        </button>
      </div>

      <style>{`
        @media (max-width: 420px) {
          .addr-city-state-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </form>
  );
}