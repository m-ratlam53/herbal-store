import mongoose from 'mongoose';
import logger from './logger.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransientTransactionError = (err) =>
  typeof err?.hasErrorLabel === 'function' && err.hasErrorLabel('TransientTransactionError');

export async function withRetryableTransaction(fn, { maxAttempts = 5, baseDelayMs = 50, maxDelayMs = 1000 } = {}) {
  let lastErr;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await fn(session);
      });
      return result;
    } catch (err) {
      lastErr = err;
      if (!isTransientTransactionError(err) || attempt === maxAttempts) {
        throw err;
      }
      const backoff = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitter = Math.random() * backoff * 0.5;
      logger.warn(
        `[withRetryableTransaction] Transient transaction error on attempt ${attempt}/${maxAttempts}, retrying in ${Math.round(backoff + jitter)}ms: ${err.message}`
      );
      await sleep(backoff + jitter);
    } finally {
      await session.endSession();
    }
  }

  throw lastErr;
}
