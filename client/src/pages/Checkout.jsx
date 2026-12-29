import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import StepProgress from '../components/checkout/StepProgress.jsx';
import ShippingForm from '../components/checkout/ShippingForm.jsx';
import PaymentSection from '../components/checkout/PaymentSection.jsx';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { createOrder, cancelOrder } from '../services/orderService.js';
import { createRazorpayOrder, verifyPayment, confirmCod } from '../services/paymentService.js';
import { getAddresses } from '../services/authService.js';
import CouponInput from '../components/cart/CouponInput.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { generateIdempotencyKey } from '../utils/idempotencyKey.js';
import { trackBeginCheckout, trackAddPaymentInfo } from '../services/analytics.js';

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector('script[src*="razorpay"]');
    if (existing) { existing.addEventListener('load', () => resolve(true)); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

function getDeliveryEstimate(minDays, maxDays) {
  const fmt = (d) =>
    d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const add = (n) => {
    const d = new Date();
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) added++;
    }
    return d;
  };
  return `${fmt(add(minDays))} – ${fmt(add(maxDays))}`;
}

function ChkLockIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function ChkLeafIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>;
}
function ChkReturnIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>;
}
function CalendarIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}

const CHECKOUT_TRUST = [
  { Icon: ChkLockIcon, label: 'SSL Secured Checkout', sub: '256-bit encryption' },
  { Icon: ChkLeafIcon, label: 'Authentic Products', sub: 'FSSAI certified' },
  { Icon: ChkReturnIcon, label: 'Easy Returns', sub: '7-day policy' },
];

export default function Checkout() {
  const { items, subtotal, dispatch } = useCart();
  const { settings } = useSettings();
  const EXPRESS_DELIVERY_CHARGE = settings.expressShippingCharge;
  const freeShippingThreshold = settings.freeShippingThreshold;
  const standardShippingCharge = settings.standardShippingCharge;
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: { email: user?.email || '' },
  });
  const [tab, setTab] = useState('ONLINE');
  const [delivery, setDelivery] = useState('standard');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [placing, setPlacing] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const idempotencyKeyRef = useRef(generateIdempotencyKey());

  useEffect(() => {
    if (!user) return;
    getAddresses()
      .then(({ data }) => {
        setAddresses(data);
        const defaultAddress = data.find((a) => a.isDefault) || data[0];
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress._id);
          reset({
            email: user?.email || '',
            fullName: defaultAddress.fullName,
            phone: defaultAddress.phone,
            line1: defaultAddress.line1,
            line2: defaultAddress.line2 || '',
            city: defaultAddress.city,
            state: defaultAddress.state,
            pincode: defaultAddress.pincode,
          });
        }
      })
      .catch(() => {});
  }, [user, reset]);

  const selectAddress = (address) => {
    setSelectedAddressId(address._id);
    reset({
      email: getValues('email') || user?.email || '',
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    });
  };

  const useNewAddress = () => {
    setSelectedAddressId(null);
    reset({
      email: getValues('email') || user?.email || '',
      fullName: '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
    });
  };

  const standardDeliveryCharge = subtotal >= freeShippingThreshold ? 0 : standardShippingCharge;
  const deliveryCharge = delivery === 'express' ? EXPRESS_DELIVERY_CHARGE : standardDeliveryCharge;
  const total = Math.max(0, subtotal - couponDiscount) + deliveryCharge;

  const beginCheckoutFired = useRef(false);
  useEffect(() => {
    if (!beginCheckoutFired.current && items.length > 0) {
      trackBeginCheckout(items, total);
      beginCheckoutFired.current = true;
    }
  }, [items, total]);

  const deliveryOptions = [
    {
      value: 'standard',
      label: 'Standard Shipping',
      sub: '3–5 business days',
      estimate: getDeliveryEstimate(3, 5),
      price: standardDeliveryCharge === 0 ? 'FREE' : formatCurrency(standardDeliveryCharge),
      priceNum: standardDeliveryCharge,
    },
    {
      value: 'express',
      label: 'Express Delivery',
      sub: '1–2 business days',
      estimate: getDeliveryEstimate(1, 2),
      price: `₹${EXPRESS_DELIVERY_CHARGE}`,
      priceNum: EXPRESS_DELIVERY_CHARGE,
    },
  ];

  const placeOrder = async (values) => {
    if (placing) return;
    setPlacing(true);

    if (!user) {
      toast.error('Please sign in to continue');
      navigate('/login');
      setPlacing(false);
      return;
    }
    if (!items.length) {
      toast.error('Your cart is empty');
      setPlacing(false);
      return;
    }

    try {
      const orderItems = items.map((i) => ({
        product: i._id,
        quantity: i.quantity,
        variant: i.variant,
      }));

      const shippingAddress = {
        fullName: values.fullName,
        phone: values.phone,
        line1: values.line1,
        line2: values.line2 || '',
        city: values.city,
        state: values.state,
        pincode: values.pincode,
      };

      const paymentMethod = tab === 'COD' ? 'cod' : 'razorpay';
      trackAddPaymentInfo(paymentMethod);

      const { data: order } = await createOrder({
        orderItems,
        shippingAddress,
        paymentMethod,
        couponCode: couponCode || undefined,
        deliveryCharge,
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (paymentMethod === 'cod') {
        await confirmCod(order._id);
        dispatch({ type: 'CLEAR_CART' });
        navigate(`/order-success?id=${order._id}`);
        return;
      }

      const ok = await loadRazorpay();
      if (!ok) {
        toast.error('Payment gateway failed to load. Please refresh and try again.');
        setPlacing(false);
        return;
      }

      const { data: rp } = await createRazorpayOrder(order._id);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: rp.order.amount,
        currency: 'INR',
        name: 'HerbStore',
        description: 'Premium Herbal Wellness',
        order_id: rp.order.id,
        handler: async (response) => {
          try {
            await verifyPayment({ ...response, orderId: order._id });
            dispatch({ type: 'CLEAR_CART' });
            setPlacing(false);
            navigate(`/order-success?id=${order._id}`);
          } catch {
            toast.error('Payment verification failed. Please contact support.');
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            cancelOrder(order._id).catch(() => {});
          },
        },
        theme: { color: '#1B4332' },
        prefill: { email: values.email, contact: values.phone },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        toast.error(response.error?.description || 'Payment failed. Please try a different method.');
      });
      rzp.open();
    } catch (e) {
      const fieldErrors = e.response?.data?.errors;
      const detail = Array.isArray(fieldErrors) && fieldErrors.length ? fieldErrors.join('; ') : null;
      toast.error(detail || e.response?.data?.message || 'Order failed. Please try again.');
      setPlacing(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Secure Checkout | HerbStore</title>
        <meta
          name="description"
          content="Complete your purchase securely. Safe payments, reliable shipping for all your herbal wellness needs."
        />
      </Helmet>

      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Link to="/cart" style={{ fontWeight: 600, color: 'var(--color-muted)', fontSize: '0.9rem' }}>
              ← Back to Cart
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--color-muted)' }}>
              <ChkLockIcon />
              <span>Secure 256-bit SSL Encrypted Checkout</span>
            </div>
          </div>

          <StepProgress current={2} />

          <div className="checkout-layout">
            <form onSubmit={handleSubmit(placeOrder)} noValidate>
              <div className="checkout-card" style={{ marginBottom: '1.25rem' }}>
                <h2 className="checkout-section-heading">
                  <span className="checkout-step-num">1</span> Shipping Information
                </h2>
                {addresses.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    {addresses.map((a) => (
                      <label
                        key={a._id}
                        className={`delivery-option${selectedAddressId === a._id ? ' selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={selectedAddressId === a._id}
                          onChange={() => selectAddress(a)}
                          style={{ accentColor: 'var(--color-primary)', width: 18, height: 18, marginTop: 2, flexShrink: 0 }}
                          aria-label={`${a.label || 'Saved address'}: ${a.fullName}`}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                            {a.label || 'Address'}{a.isDefault ? ' · Default' : ''}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '2px' }}>
                            {a.fullName} — {a.line1}, {a.city}, {a.state} {a.pincode}
                          </div>
                        </div>
                      </label>
                    ))}
                    <label className={`delivery-option${selectedAddressId === null ? ' selected' : ''}`}>
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === null}
                        onChange={useNewAddress}
                        style={{ accentColor: 'var(--color-primary)', width: 18, height: 18, marginTop: 2, flexShrink: 0 }}
                        aria-label="Enter a new address"
                      />
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>+ Enter a new address</div>
                    </label>
                  </div>
                )}
                <ShippingForm register={register} errors={errors} />
              </div>

              <div className="checkout-card" style={{ marginBottom: '1.25rem' }}>
                <h2 className="checkout-section-heading">
                  <span className="checkout-step-num">2</span> Delivery Method
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {deliveryOptions.map((opt) => (
                    <label
                      key={opt.value}
                      className={`delivery-option${delivery === opt.value ? ' selected' : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', flex: 1 }}>
                        <input
                          type="radio"
                          name="dlv"
                          checked={delivery === opt.value}
                          onChange={() => setDelivery(opt.value)}
                          style={{ accentColor: 'var(--color-primary)', width: 18, height: 18, marginTop: 2, flexShrink: 0 }}
                          aria-label={opt.label}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{opt.label}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '2px' }}>{opt.sub}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <CalendarIcon />
                            Est. delivery: {opt.estimate}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontWeight: 800,
                          color: opt.value === 'standard' ? 'var(--color-primary)' : 'var(--color-text)',
                          fontSize: '0.95rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {opt.price}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="checkout-card" style={{ marginBottom: '1.25rem' }}>
                <h2 className="checkout-section-heading">
                  <span className="checkout-step-num">3</span> Payment Method
                </h2>
                <PaymentSection tab={tab} setTab={setTab} codEnabled={settings.codEnabled} />

                <div style={{
                  marginTop: '1rem',
                  padding: '0.85rem 1rem',
                  background: '#f0f7f4',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.82rem',
                  color: 'var(--color-muted)',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'flex-start',
                  border: '1px solid rgba(27,67,50,0.08)',
                }}>
                  <span style={{ flexShrink: 0, color: 'var(--color-primary)', display: 'flex' }}><ChkLockIcon /></span>
                  <span>Your payment information is encrypted and never stored on our servers. All transactions are processed securely via Razorpay.</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={placing}
                style={{
                  width: '100%',
                  padding: '1.1rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  opacity: placing ? 0.7 : 1,
                  cursor: placing ? 'not-allowed' : 'pointer',
                }}
              >
                {placing ? 'Placing Order…' : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ChkLockIcon />Place Order
                  </span>
                )}
              </button>
            </form>

            <div className="checkout-summary-col">
              <div className="checkout-card order-summary-card" style={{ marginBottom: '1.25rem' }}>
                <h2 style={{ marginTop: 0, marginBottom: '1.25rem', fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
                  {items.map((i) => (
                    <div key={`${i._id}-${i.variant}`} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{ position: 'relative', flexShrink: 0 }}>
                        <img
                          src={i.image}
                          alt={i.name}
                          loading="lazy"
                          style={{ width: 60, height: 60, borderRadius: 'var(--radius-sm)', objectFit: 'cover', border: '1px solid var(--border-light)' }}
                          onError={(e) => { e.target.src = 'https://placehold.co/60x60?text=P'; }}
                        />
                        <span style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          background: 'var(--color-primary)',
                          color: '#fff',
                          fontSize: 10,
                          fontWeight: 700,
                          minWidth: 18,
                          height: 18,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          {i.quantity}
                        </span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.3 }}>{i.name}</div>
                        {i.variant && <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>{i.variant}</div>}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                        {formatCurrency(i.price * i.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <CouponInput
                  subtotal={subtotal}
                  onApplied={(d) => {
                    setCouponDiscount(d.discountAmount);
                    setCouponCode(d.code);
                  }}
                />

                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.92rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-muted)' }}>
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-muted)' }}>
                    <span>Shipping</span>
                    <span style={{ color: deliveryCharge === 0 ? 'var(--color-primary)' : 'inherit', fontWeight: deliveryCharge === 0 ? 700 : 400 }}>
                      {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
                    </span>
                  </div>
                  {couponDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2d7a2d', fontWeight: 600 }}>
                      <span>Coupon Discount</span>
                      <span>−{formatCurrency(couponDiscount)}</span>
                    </div>
                  )}
                </div>

                <div style={{
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: '2px solid var(--border-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-muted)' }}>
                    Total
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.85rem', color: 'var(--color-primary)' }}>
                    {formatCurrency(total)}
                  </span>
                </div>

                {delivery === 'standard' && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--color-muted)', textAlign: 'right', fontStyle: 'italic' }}>
                    Est. delivery: {deliveryOptions[0].estimate}
                  </div>
                )}
                {delivery === 'express' && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--color-primary)', textAlign: 'right', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                    <CalendarIcon />Express delivery by {deliveryOptions[1].estimate.split('–')[0].trim()}
                  </div>
                )}
              </div>

              <div style={{ background: '#fff', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', padding: '1rem' }}>
                {CHECKOUT_TRUST.map((t, i) => (
                  <div key={t.label} style={{
                    display: 'flex',
                    gap: '0.65rem',
                    alignItems: 'center',
                    padding: '0.6rem 0',
                    borderBottom: i < CHECKOUT_TRUST.length - 1 ? '1px solid var(--border-light)' : 'none',
                  }}>
                    <span style={{ color: 'var(--color-primary)', flexShrink: 0, display: 'flex' }}><t.Icon /></span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{t.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>{t.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .checkout-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 2rem;
          align-items: start;
          margin-top: 1.5rem;
        }
        .checkout-card {
          background: #fff;
          border-radius: var(--radius);
          box-shadow: var(--shadow);
          padding: 1.75rem;
        }
        .checkout-section-heading {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-family: var(--font-display);
          font-size: 1.15rem;
          margin: 0 0 1.25rem;
          color: var(--color-primary);
        }
        .checkout-step-num {
          width: 28px;
          height: 28px;
          background: var(--color-primary);
          color: #fff;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .delivery-option {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 0.9rem 1rem;
          border-radius: var(--radius-sm);
          border: 2px solid var(--border-light);
          background: #fff;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
          gap: 1rem;
        }
        .delivery-option.selected {
          border-color: var(--color-primary);
          background: rgba(27,67,50,0.03);
        }
        .checkout-summary-col {
          position: sticky;
          top: 100px;
        }
        .order-summary-card {
          position: sticky;
          top: 100px;
        }
        @media (max-width: 900px) {
          .checkout-layout {
            grid-template-columns: 1fr;
          }
          .checkout-summary-col {
            position: static;
            order: -1;
          }
          .order-summary-card {
            position: static;
          }
        }
        @media (max-width: 480px) {
          .checkout-card {
            padding: 1.25rem;
          }
        }
      `}</style>
    </>
  );
}
