// Standalone integration test for the orphaned-payment fix in
// createRazorpayOrder (server/controllers/paymentController.js).
// Run directly with:  node server/scripts/test-razorpay-order-reuse.mjs
//
// createRazorpayOrder itself needs real Razorpay API connectivity (orders.fetch
// / orders.create), which isn't available in this sandbox — same constraint
// documented in e2e/tests/api/payment-security.api.spec.js. This script
// instead directly exercises the exact compare-and-swap MongoDB query the
// controller uses to claim a new razorpay_order_id, firing genuinely
// concurrent claims via Promise.all to prove two simultaneous "first ever"
// create-order calls for the same DB order can never both overwrite each
// other — exactly the scenario that orphaned payments before this fix.

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

const { default: Order } = await import('../models/Order.js');

let failures = 0;
function assert(condition, message) {
  if (condition) {
    console.log(`  PASS - ${message}`);
  } else {
    console.error(`  FAIL - ${message}`);
    failures++;
  }
}

// The exact compare-and-swap the controller performs.
async function claimRazorpayOrderId(orderId, existingId, newId) {
  return Order.findOneAndUpdate(
    { _id: orderId, 'paymentResult.razorpay_order_id': existingId ?? null },
    { $set: { 'paymentResult.razorpay_order_id': newId } },
    { new: true }
  );
}

async function main() {
  console.log('[test] starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  console.log('[test] connected\n');

  const order = await Order.create({
    user: new mongoose.Types.ObjectId(),
    orderItems: [{ product: new mongoose.Types.ObjectId(), name: 'x', quantity: 1, price: 100 }],
    shippingAddress: { fullName: 'x', phone: '9999999999', line1: 'x', city: 'x', state: 'x', pincode: '400001' },
    paymentMethod: 'razorpay',
    subtotal: 100,
    discountAmount: 0,
    deliveryCharge: 0,
    totalAmount: 100,
    isPaid: false,
    orderStatus: 'pending',
  });

  console.log('[test] Scenario 1: two concurrent "first ever" claims race for the same order');
  const [resultA, resultB] = await Promise.all([
    claimRazorpayOrderId(order._id, undefined, 'order_test_RACE_A'),
    claimRazorpayOrderId(order._id, undefined, 'order_test_RACE_B'),
  ]);

  const winners = [resultA, resultB].filter(Boolean);
  assert(winners.length === 1, `exactly one of the two concurrent claims wins (got ${winners.length})`);

  const finalOrder = await Order.findById(order._id);
  const finalId = finalOrder.paymentResult.razorpay_order_id;
  assert(
    finalId === 'order_test_RACE_A' || finalId === 'order_test_RACE_B',
    `the order ends up with exactly one of the two attempted ids, not both/neither/corrupted (got "${finalId}")`
  );
  assert(
    winners[0].paymentResult.razorpay_order_id === finalId,
    'the winning findOneAndUpdate result matches what actually persisted'
  );

  console.log('\n[test] Scenario 2: a retry with the correct existingId reuses cleanly (no unintended overwrite)');
  const retryResult = await claimRazorpayOrderId(order._id, finalId, finalId);
  assert(!!retryResult, 'a compare-and-swap against the CURRENT id succeeds (idempotent re-affirmation)');

  console.log('\n[test] Scenario 3: a stale/wrong existingId can never overwrite the current one');
  const staleAttempt = await claimRazorpayOrderId(order._id, 'order_test_STALE_WRONG_ID', 'order_test_HIJACK');
  assert(!staleAttempt, 'a claim against a stale/incorrect existingId is rejected — current id is untouched');
  const afterStaleAttempt = await Order.findById(order._id);
  assert(
    afterStaleAttempt.paymentResult.razorpay_order_id === finalId,
    'order still has the original winning id after the rejected stale-claim attempt'
  );

  await mongoose.disconnect();
  await mongod.stop();

  console.log(`\n[test] ${failures === 0 ? 'ALL TESTS PASSED' : `${failures} TEST(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('[test] fatal error:', err);
  process.exit(1);
});
