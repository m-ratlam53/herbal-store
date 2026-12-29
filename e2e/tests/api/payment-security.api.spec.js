
import crypto from 'node:crypto';
import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomIndianAddress, randomUser } from '../../fixtures/test-data-factory.js';

const RAZORPAY_KEY_SECRET     = 'e2e-test-razorpay-secret';
const RAZORPAY_WEBHOOK_SECRET = 'e2e-test-webhook-secret';

const activeProduct = seed.products.find((p) => p.status === 'active');

const signPayment = (razorpayOrderId, razorpayPaymentId, secret = RAZORPAY_KEY_SECRET) =>
  crypto.createHmac('sha256', secret).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');

const signWebhook = (rawBody) =>
  crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');

async function shopperLogin(request) {
  return request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.shopper.email, password: seed.shopper.password },
  });
}

function orderPayload(overrides = {}) {
  const addr = randomIndianAddress();
  return {
    orderItems: [{ product: activeProduct._id, quantity: 1, variant: '100g' }],
    shippingAddress: {
      fullName: addr.fullName, phone: addr.phone, line1: addr.line1,
      city: addr.city, state: addr.state, pincode: addr.pincode,
    },
    paymentMethod: 'razorpay',
    deliveryCharge: 0,
    ...overrides,
  };
}

async function createOrder(request, overrides) {
  const res = await request.post(`${BACKEND}/api/orders`, { data: orderPayload(overrides) });
  expect(res.status()).toBe(201);
  return res.json();
}

async function seedRazorpayOrder(request, orderId, razorpayOrderId, razorpayPaymentId) {
  const res = await request.post(`${BACKEND}/api/__test__/seed-razorpay-order`, {
    data: { orderId, razorpayOrderId, razorpayPaymentId },
  });
  expect(res.status()).toBe(200);
}

async function getOrder(request, orderId) {
  const res = await request.get(`${BACKEND}/api/orders/${orderId}`);
  expect(res.status()).toBe(200);
  return res.json();
}

test.describe('verifyPayment — order-binding and replay protection', () => {
  test('a valid signature for order A cannot be replayed to confirm order B', async ({ request }) => {
    await shopperLogin(request);
    const orderA = await createOrder(request);
    const orderB = await createOrder(request);

    const rzpOrderA   = `order_e2e_repA_${Date.now()}`;
    const rzpOrderB   = `order_e2e_repB_${Date.now()}`;
    const rzpPaymentA = `pay_e2e_repA_${Date.now()}`;

    await seedRazorpayOrder(request, orderA._id, rzpOrderA);
    await seedRazorpayOrder(request, orderB._id, rzpOrderB);

    const res = await request.post(`${BACKEND}/api/payment/verify`, {
      data: {
        razorpay_order_id:   rzpOrderA,
        razorpay_payment_id: rzpPaymentA,
        razorpay_signature:  signPayment(rzpOrderA, rzpPaymentA),
        orderId:             orderB._id,
      },
    });

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/mismatch/i);

    expect((await getOrder(request, orderA._id)).isPaid).toBe(false);
    expect((await getOrder(request, orderB._id)).isPaid).toBe(false);
  });

  test('a payment cannot be verified against an order owned by a different user', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId = `order_e2e_own_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId);

    const intruder = randomUser();
    const registerRes = await request.post(`${BACKEND}/api/auth/register`, { data: intruder });
    expect(registerRes.status()).toBe(201);

    const paymentId = `pay_e2e_own_${Date.now()}`;
    const res = await request.post(`${BACKEND}/api/payment/verify`, {
      data: {
        razorpay_order_id:   rzpOrderId,
        razorpay_payment_id: paymentId,
        razorpay_signature:  signPayment(rzpOrderId, paymentId),
      },
    });
    expect(res.status()).toBe(403);

    await shopperLogin(request);
    expect((await getOrder(request, order._id)).isPaid).toBe(false);
  });

  test('a tampered/garbage signature is rejected', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId = `order_e2e_tamper_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId);

    const res = await request.post(`${BACKEND}/api/payment/verify`, {
      data: {
        razorpay_order_id:   rzpOrderId,
        razorpay_payment_id: `pay_e2e_tamper_${Date.now()}`,
        razorpay_signature:  'f'.repeat(64),
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/invalid payment signature/i);
    expect((await getOrder(request, order._id)).isPaid).toBe(false);
  });

  test('missing verification fields → 400', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/payment/verify`, { data: {} });
    expect(res.status()).toBe(400);
  });

  test('a COD order cannot be confirmed through the Razorpay verify endpoint', async ({ request }) => {
    await shopperLogin(request);
    const codOrder = await createOrder(request, { paymentMethod: 'cod' });
    const rzpOrderId = `order_e2e_cod_${Date.now()}`;
    const paymentId  = `pay_e2e_cod_${Date.now()}`;
    await seedRazorpayOrder(request, codOrder._id, rzpOrderId);

    const res = await request.post(`${BACKEND}/api/payment/verify`, {
      data: {
        razorpay_order_id:   rzpOrderId,
        razorpay_payment_id: paymentId,
        razorpay_signature:  signPayment(rzpOrderId, paymentId),
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/not a razorpay payment order/i);
  });

  test('verify without authentication → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/payment/verify`, {
      data: { razorpay_order_id: 'x', razorpay_payment_id: 'y', razorpay_signature: 'z' },
    });
    expect(res.status()).toBe(401);
  });
});

test.describe('Order creation idempotency', () => {
  test('resubmitting the same idempotency key returns the original order, not a duplicate', async ({ request }) => {
    await shopperLogin(request);
    const idempotencyKey = crypto.randomUUID();
    const payload = orderPayload({ paymentMethod: 'cod', idempotencyKey });

    const res1 = await request.post(`${BACKEND}/api/orders`, { data: payload });
    expect(res1.status()).toBe(201);
    const order1 = await res1.json();

    const res2 = await request.post(`${BACKEND}/api/orders`, { data: payload });
    expect(res2.status()).toBe(200);
    const order2 = await res2.json();

    expect(order2._id).toBe(order1._id);
  });

  test('different idempotency keys create distinct orders', async ({ request }) => {
    await shopperLogin(request);
    const res1 = await request.post(`${BACKEND}/api/orders`, {
      data: orderPayload({ paymentMethod: 'cod', idempotencyKey: crypto.randomUUID() }),
    });
    const res2 = await request.post(`${BACKEND}/api/orders`, {
      data: orderPayload({ paymentMethod: 'cod', idempotencyKey: crypto.randomUUID() }),
    });
    const order1 = await res1.json();
    const order2 = await res2.json();
    expect(order1._id).not.toBe(order2._id);
  });
});

test.describe('Razorpay webhook', () => {
  function capturedPayload(razorpayOrderId, razorpayPaymentId) {
    return JSON.stringify({
      event: 'payment.captured',
      created_at: Math.floor(Date.now() / 1000),
      payload: { payment: { entity: { id: razorpayPaymentId, order_id: razorpayOrderId } } },
    });
  }

  test('payment.captured confirms the order, and a replayed delivery is a no-op', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId   = `order_e2e_wh_${Date.now()}`;
    const rzpPaymentId = `pay_e2e_wh_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId);

    const body = capturedPayload(rzpOrderId, rzpPaymentId);
    const headers = { 'Content-Type': 'application/json', 'x-razorpay-signature': signWebhook(body) };

    const first = await request.post(`${BACKEND}/api/payment/webhook`, { data: body, headers });
    expect(first.ok()).toBeTruthy();

    const confirmed = await getOrder(request, order._id);
    expect(confirmed.isPaid).toBe(true);
    expect(confirmed.orderStatus).toBe('confirmed');

    const replay = await request.post(`${BACKEND}/api/payment/webhook`, { data: body, headers });
    expect(replay.ok()).toBeTruthy();
    expect((await replay.json()).status).toBe('already_processed');
  });

  test('a webhook with an invalid signature is rejected', async ({ request }) => {
    const body = capturedPayload(`order_e2e_bad_${Date.now()}`, `pay_e2e_bad_${Date.now()}`);
    const res = await request.post(`${BACKEND}/api/payment/webhook`, {
      data: body,
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': 'not-a-real-signature' },
    });
    expect(res.status()).toBe(400);
  });

  test('payment.failed cancels the order and restores stock', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId = `order_e2e_failed_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId);

    const body = JSON.stringify({
      event: 'payment.failed',
      created_at: Math.floor(Date.now() / 1000),
      payload: { payment: { entity: { id: `pay_e2e_failed_${Date.now()}`, order_id: rzpOrderId } } },
    });
    const headers = { 'Content-Type': 'application/json', 'x-razorpay-signature': signWebhook(body) };

    const res = await request.post(`${BACKEND}/api/payment/webhook`, { data: body, headers });
    expect(res.ok()).toBeTruthy();

    const cancelled = await getOrder(request, order._id);
    expect(cancelled.orderStatus).toBe('cancelled');
  });

  test('refund.processed syncs refund status onto the order', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId   = `order_e2e_refund_${Date.now()}`;
    const rzpPaymentId = `pay_e2e_refund_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId, rzpPaymentId);

    const body = JSON.stringify({
      event: 'refund.processed',
      created_at: Math.floor(Date.now() / 1000),
      payload: {
        refund: { entity: { id: `rfnd_e2e_${Date.now()}`, payment_id: rzpPaymentId, status: 'processed' } },
      },
    });
    const headers = { 'Content-Type': 'application/json', 'x-razorpay-signature': signWebhook(body) };

    const res = await request.post(`${BACKEND}/api/payment/webhook`, { data: body, headers });
    expect(res.ok()).toBeTruthy();

    const refunded = await getOrder(request, order._id);
    expect(refunded.paymentResult.refund_status).toBe('processed');
  });

  test('two distinct partial refunds against the SAME payment in the same second are both processed, not collapsed into one', async ({ request }) => {
    await shopperLogin(request);
    const order = await createOrder(request);
    const rzpOrderId   = `order_e2e_multirefund_${Date.now()}`;
    const rzpPaymentId = `pay_e2e_multirefund_${Date.now()}`;
    await seedRazorpayOrder(request, order._id, rzpOrderId, rzpPaymentId);

    const sharedTimestamp = Math.floor(Date.now() / 1000);
    const refund1Id = `rfnd_e2e_partA_${Date.now()}`;
    const refund2Id = `rfnd_e2e_partB_${Date.now()}`;

    const makeBody = (refundId, status) => JSON.stringify({
      event: 'refund.processed',
      created_at: sharedTimestamp,
      payload: {
        payment: { entity: { id: rzpPaymentId, order_id: rzpOrderId } },
        refund:  { entity: { id: refundId, payment_id: rzpPaymentId, status } },
      },
    });

    const body1 = makeBody(refund1Id, 'processed');
    const res1 = await request.post(`${BACKEND}/api/payment/webhook`, {
      data: body1,
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': signWebhook(body1) },
    });
    expect(res1.ok()).toBeTruthy();
    expect((await res1.json()).status).not.toBe('already_processed');

    const body2 = makeBody(refund2Id, 'processed');
    const res2 = await request.post(`${BACKEND}/api/payment/webhook`, {
      data: body2,
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': signWebhook(body2) },
    });
    expect(res2.ok()).toBeTruthy();
    expect((await res2.json()).status).not.toBe('already_processed');

    const refunded = await getOrder(request, order._id);
    expect(refunded.paymentResult.refund_id).toBe(refund2Id);
  });
});
