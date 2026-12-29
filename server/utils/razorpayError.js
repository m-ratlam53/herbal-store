export const razorpayErrorMessage = (err) =>
  err?.error?.description || err?.message || JSON.stringify(err);
