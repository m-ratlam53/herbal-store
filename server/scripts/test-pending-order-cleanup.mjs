// Standalone integration test for jobs/expirePendingOrders.js.
// Run directly with:  node server/scripts/test-pending-order-cleanup.mjs
//
// Spins up an ephemeral in-memory MongoDB (the project's real Atlas
// database is never touched), creates fixtures directly via the real
// Mongoose models, and asserts the reaper job's behavior end-to-end:
//   - an abandoned pending order (no payment ever recorded) is cancelled
//     and its stock restored
//   - a pending order with a recorded payment is NOT blindly cancelled when
//     Razorpay can't be reached to confirm it — reconciliation fails safe
//   - a recent pending order (under the timeout) is left untouched
//   - re-running the job never restores the same order's stock twice
//
// mongodb-memory-server lives in the repo root's devDependencies (used by
// the Playwright E2E harness) — Node's module resolution walks up from
// server/scripts/ to find it there.

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.RAZORPAY_KEY_ID = 'rzp_test_scriptFake0000';
process.env.RAZORPAY_KEY_SECRET = 'script-test-fake-secret';

const { default: Product } = await import('../models/Product.js');
const { default: Order } = await import('../models/Order.js');
const { expirePendingOrders } = await import('../jobs/expirePendingOrders.js');

let failures = 0;
function assert(condition, message) {
  if (condition) {
    console.log(`  PASS - ${message}`);
  } else {
    console.error(`  FAIL - ${message}`);
    failures++;
  }
}

async function backdate(orderId, date) {
  await Order.collection.updateOne({ _id: orderId }, { $set: { createdAt: date } });
}

async function main() {
  console.log('[test] starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  console.log('[test] connected\n');

  const product = await Product.create({
    name: 'Cleanup Test Product',
    slug: `cleanup-test-product-${Date.now()}`,
    description: 'A product used only by test-pending-order-cleanup.mjs',
    categories: ['test'],
    price: 100,
    mrp: 120,
    stock: 10,
    status: 'active',
  });

  const user = new mongoose.Types.ObjectId();
  const backdated = new Date(Date.now() - 60 * 60 * 1000); // 60 min ago — stale
  const recent    = new Date(Date.now() - 5 * 60 * 1000);  // 5 min ago — not stale

  const baseOrder = {
    user,
    orderItems: [{ product: product._id, name: product.name, quantity: 2, price: 100 }],
    shippingAddress: {
      fullName: 'Test User', phone: '9999999999', line1: 'x',
      city: 'x', state: 'x', pincode: '400001',
    },
    paymentMethod: 'razorpay',
    subtotal: 200,
    discountAmount: 0,
    deliveryCharge: 0,
    totalAmount: 200,
    isPaid: false,
    orderStatus: 'pending',
  };

  // Deduct stock up front the way createOrder would for 3 orders x 2 qty,
  // so we can assert exactly how much comes back.
  await Product.updateOne({ _id: product._id }, { $inc: { stock: -6 } });

  const abandoned = await Order.create({ ...baseOrder });
  const awaitingReconciliation = await Order.create({
    ...baseOrder,
    paymentResult: { razorpay_order_id: 'order_fake_recon', razorpay_payment_id: 'pay_fake_recon' },
  });
  const freshPending = await Order.create({ ...baseOrder });

  await backdate(abandoned._id, backdated);
  await backdate(awaitingReconciliation._id, backdated);
  await backdate(freshPending._id, recent);

  console.log('[test] Run 1: expirePendingOrders({ olderThanMinutes: 30 })');
  const result1 = await expirePendingOrders({ olderThanMinutes: 30 });
  console.log('  result:', result1, '\n');

  const abandonedAfter = await Order.findById(abandoned._id);
  assert(abandonedAfter.orderStatus === 'cancelled', 'abandoned stale order (no payment recorded) is cancelled');

  const productAfterRun1 = await Product.findById(product._id);
  assert(
    productAfterRun1.stock === 6,
    `stock restored for the abandoned order only (expected 6, got ${productAfterRun1.stock})`
  );

  const reconAfter = await Order.findById(awaitingReconciliation._id);
  assert(
    reconAfter.orderStatus === 'pending',
    "order with a recorded payment is NOT cancelled when Razorpay can't be reached (reconciliation fails safe)"
  );

  const freshAfter = await Order.findById(freshPending._id);
  assert(freshAfter.orderStatus === 'pending', 'a recent pending order (under the timeout) is left untouched');

  console.log('\n[test] Run 2: expirePendingOrders({ olderThanMinutes: 30 }) again (duplicate-run safety)');
  const result2 = await expirePendingOrders({ olderThanMinutes: 30 });
  console.log('  result:', result2, '\n');

  const productAfterRun2 = await Product.findById(product._id);
  assert(productAfterRun2.stock === 6, 'stock is NOT restored a second time on a repeat run (no double-restoration)');
  assert(result2.cancelled === 0, 'second run finds nothing new to cancel (already-cancelled order is not reprocessed)');

  await mongoose.disconnect();
  await mongod.stop();

  console.log(`\n[test] ${failures === 0 ? 'ALL TESTS PASSED' : `${failures} TEST(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('[test] fatal error:', err);
  process.exit(1);
});
