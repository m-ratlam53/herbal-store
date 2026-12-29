const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const inputStyle = (hasError) => ({
  width: '100%',
  padding: '0.8rem 1rem',
  borderRadius: 'var(--radius-sm)',
  border: `1.5px solid ${hasError ? 'var(--color-error)' : 'var(--border-light)'}`,
  background: '#fff',
  fontSize: '0.95rem',
  fontFamily: 'var(--font-body)',
  color: 'var(--color-text)',
  outline: 'none',
  transition: 'border-color 0.2s ease',
  minHeight: 48,
  appearance: 'none',
  WebkitAppearance: 'none',
});

const labelStyle = {
  fontSize: '0.7rem',
  letterSpacing: '0.1em',
  marginBottom: '0.4rem',
  fontWeight: 700,
  color: 'var(--color-muted)',
  textTransform: 'uppercase',
  display: 'block',
};

function Field({ label, required, error, children }) {
  return (
    <div>
      <label style={labelStyle}>
        {label}
        {required && <span aria-hidden style={{ color: 'var(--color-error)', marginLeft: 2 }}>*</span>}
      </label>
      {children}
      {error && (
        <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.78rem', marginTop: '0.3rem', margin: '0.3rem 0 0' }}>
          {error.message || `${label} is required`}
        </p>
      )}
    </div>
  );
}

export default function ShippingForm({ register, errors }) {
  return (
    <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'grid', gap: '1rem' }}>
      <legend className="sr-only">Shipping Address</legend>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <Field label="Full Name" required error={errors?.fullName}>
          <input
            {...register('fullName', {
              required: true,
              minLength: { value: 2, message: 'Full name must be at least 2 characters' },
            })}
            autoComplete="name"
            aria-required="true"
            aria-invalid={!!errors?.fullName}
            placeholder="Your full name"
            style={inputStyle(errors?.fullName)}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = errors?.fullName ? 'var(--color-error)' : 'var(--border-light)'; }}
          />
        </Field>
        <Field label="Email Address" required error={errors?.email}>
          <input
            type="email"
            {...register('email', { required: true })}
            autoComplete="email"
            aria-required="true"
            aria-invalid={!!errors?.email}
            placeholder="you@example.com"
            style={inputStyle(errors?.email)}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = errors?.email ? 'var(--color-error)' : 'var(--border-light)'; }}
          />
        </Field>
      </div>

      <Field label="Phone Number" required error={errors?.phone}>
        <input
          type="tel"
          {...register('phone', { required: true, pattern: /^[6-9]\d{9}$/ })}
          autoComplete="tel"
          aria-required="true"
          aria-invalid={!!errors?.phone}
          placeholder="10-digit mobile number"
          style={inputStyle(errors?.phone)}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors?.phone ? 'var(--color-error)' : 'var(--border-light)'; }}
        />
      </Field>

      <Field label="Street Address" required error={errors?.line1}>
        <input
          {...register('line1', {
            required: true,
            minLength: { value: 5, message: 'Address must be at least 5 characters' },
          })}
          autoComplete="address-line1"
          aria-required="true"
          aria-invalid={!!errors?.line1}
          placeholder="House no., building, street name"
          style={inputStyle(errors?.line1)}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors?.line1 ? 'var(--color-error)' : 'var(--border-light)'; }}
        />
      </Field>

      <Field label="Apartment / Flat / Suite (Optional)">
        <input
          {...register('line2')}
          autoComplete="address-line2"
          placeholder="Flat 4B, Tower C, Landmark..."
          style={inputStyle(false)}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--border-light)'; }}
        />
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <Field label="City" required error={errors?.city}>
          <input
            {...register('city', {
              required: true,
              minLength: { value: 2, message: 'City must be at least 2 characters' },
            })}
            autoComplete="address-level2"
            aria-required="true"
            aria-invalid={!!errors?.city}
            placeholder="Your city"
            style={inputStyle(errors?.city)}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = errors?.city ? 'var(--color-error)' : 'var(--border-light)'; }}
          />
        </Field>
        <Field label="State" required error={errors?.state}>
          <div style={{ position: 'relative' }}>
            <select
              {...register('state', { required: true })}
              autoComplete="address-level1"
              aria-required="true"
              aria-invalid={!!errors?.state}
              style={{ ...inputStyle(errors?.state), paddingRight: '2.5rem', cursor: 'pointer' }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = errors?.state ? 'var(--color-error)' : 'var(--border-light)'; }}
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </Field>
      </div>

      <Field label="Pincode" required error={errors?.pincode}>
        <input
          {...register('pincode', { required: true, pattern: /^\d{6}$/ })}
          autoComplete="postal-code"
          aria-required="true"
          aria-invalid={!!errors?.pincode}
          placeholder="6-digit pincode"
          maxLength={6}
          inputMode="numeric"
          style={{ ...inputStyle(errors?.pincode), maxWidth: 200 }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = errors?.pincode ? 'var(--color-error)' : 'var(--border-light)'; }}
        />
      </Field>
    </fieldset>
  );
}
