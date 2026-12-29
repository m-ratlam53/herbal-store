import Order from '../models/Order.js';
import User from '../models/User.js';
import { restoreItemStock } from '../controllers/orderController.js';
import { getRazorpay } from '../config/razorpay.js';
import { razorpayErrorMessage } from '../utils/razorpayError.js';
import { sendOrderConfirmation } from '../utils/sendEmail.js';
import logger from '../utils/logger.js';

const DEFAULT_TIMEOUT_MINUTES = Number(process.env.PENDING_ORDER_TIMEOUT_MINUTES) || 30;

export async function expirePendingOrders({ olderThanMinutes = DEFAULT_TIMEOUT_MINUTES } = {}) {
  const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000);

  const staleOrders = await Order.find({
    orderStatus: 'pending',
    createdAt: { $lt: cutoff },
  });

  let cancelled = 0;
  let reconciled = 0;
  let skipped = 0;

  for (const order of staleOrders) {
    const paymentId = order.paymentResult?.razorpay_payment_id;

    if (paymentId) {
      try {
        const razorpay = getRazorpay();
        const payment = await razorpay.payments.fetch(paymentId);

        if (payment.status === 'captured') {
          const claimed = await Order.findOneAndUpdate(
            { _id: order._id, orderStatus: 'pending' },
            { $set: { isPaid: true, paidAt: new Date(), orderStatus: 'confirmed' } },
            { new: true }
          );
          if (claimed) {
            reconciled++;
            logger.info(
              `[expirePendingOrders] Reconciled stale order ${order._id} — payment ${paymentId} was actually captured`
            );

            const user = await User.findById(claimed.user);
            if (user?.email) {
              sendOrderConfirmation(user.email, user.name, claimed).catch((err) =>
                logger.error(`Reconciliation confirmation email failed for order ${claimed._id}: ${err.message}`)
              );
            }
          }
          continue;
        }

      } catch (err) {
        logger.error(
          `[expirePendingOrders] Razorpay reconciliation failed for order ${order._id} (payment ${paymentId}): ${razorpayErrorMessage(err)}`
        );
        skipped++;
        continue;
      }
    }

    const claimed = await Order.findOneAndUpdate(
      { _id: order._id, orderStatus: 'pending' },
      { $set: { orderStatus: 'cancelled' } },
      { new: true }
    );
    if (!claimed) continue;

    await restoreItemStock(claimed.orderItems);
    cancelled++;
    logger.info(
      `[expirePendingOrders] Cancelled stale pending order ${claimed._id} (created ${claimed.createdAt.toISOString()}) and restored stock`
    );
  }

  const result = { checked: staleOrders.length, cancelled, reconciled, skipped };
  if (result.checked > 0) {
    logger.info(
      `[expirePendingOrders] Run complete — checked:${result.checked} cancelled:${result.cancelled} reconciled:${result.reconciled} skipped:${result.skipped}`
    );
  }
  return result;
}
