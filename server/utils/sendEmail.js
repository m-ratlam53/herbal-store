import nodemailer from 'nodemailer';
import dns from 'dns';
import crypto from 'crypto';
import logger from './logger.js';
import Settings from '../models/Settings.js';
import { generateInvoiceBuffer, invoiceNumberFor } from './invoicePdf.js';

const smtpHostname = process.env.SMTP_HOST;

async function resolveIPv4(hostname) {
  if (!hostname) return hostname;
  try {
    const { address } = await dns.promises.lookup(hostname, { family: 4 });
    return address;
  } catch (err) {
    logger.warn(`Could not resolve ${hostname} to an IPv4 address, falling back to hostname: ${err.message}`);
    return hostname;
  }
}

const resolvedSmtpHost = process.env.BREVO_API_KEY ? smtpHostname : await resolveIPv4(smtpHostname);

const smtpTransporter = () => nodemailer.createTransport({
  host: resolvedSmtpHost,
  port: Number(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  tls: {
    servername: smtpHostname,
  },
  pool:           true,
  maxConnections: 5,
  maxMessages:    100,
  connectionTimeout: 10_000,
  greetingTimeout:   10_000,
  socketTimeout:     10_000,
});

const toBrevoRecipients = (to) =>
  String(to).split(',').map((email) => email.trim()).filter(Boolean).map((email) => ({ email }));

const brevoTransporter = {
  async sendMail({ from: sender, to, subject, html, text, attachments, headers }) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key':      process.env.BREVO_API_KEY,
        'content-type': 'application/json',
        accept:         'application/json',
      },
      body: JSON.stringify({
        sender:      { name: sender.name, email: sender.address },
        to:          toBrevoRecipients(to),
        subject,
        htmlContent: html,
        textContent: text,
        headers,
        attachment:  attachments?.map((a) => ({
          name:    a.filename,
          content: Buffer.from(a.content).toString('base64'),
        })),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`Brevo API ${res.status}: ${body.message || res.statusText}`);
    }
    return res.json();
  },
};

const baseTransporter = process.env.BREVO_API_KEY ? brevoTransporter : smtpTransporter();

const transporter = {
  sendMail: (options) => baseTransporter.sendMail({
    ...options,
    headers: { 'X-Entity-Ref-ID': crypto.randomUUID(), ...options.headers },
  }),
};


const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const smtpReady = () => {
  if (!process.env.BREVO_API_KEY && (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD)) {
    logger.error('Email credentials missing (BREVO_API_KEY or SMTP_EMAIL/SMTP_PASSWORD) — email will not be sent');
    return false;
  }
  return true;
};

const from = () => ({
  name:    process.env.FROM_NAME || 'HerbStore',
  address: process.env.FROM_EMAIL || process.env.SMTP_EMAIL,
});

const baseTemplate = (content) => `
<div style="font-family:Georgia,serif;color:#2D5016;max-width:600px;">
  <div style="background:#F5F1E8;padding:2rem;border-radius:8px;">
    ${content}
  </div>
  <p style="color:#6B6B5B;font-size:0.9rem;margin-top:1rem;">
    Rooted in Purity — HerbStore<br/>
    <a href="${process.env.CLIENT_URL || 'https://example.com'}" style="color:#6B6B5B;">Visit our store</a>
  </p>
</div>
`;


const orderConfirmationTemplate = (order) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#2D5016;">Order Confirmed!</h2>
    <p>Thank you for your order. We're preparing it for shipment.</p>
    <table style="width:100%;border-collapse:collapse;margin:1rem 0;">
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Order ID:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">#${order._id}</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Items:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">${order.items?.length || 0} item(s)</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;"><strong>Total Amount:</strong></td>
        <td style="padding:0.5rem;">₹${order.totalAmount?.toFixed(2)}</td>
      </tr>
    </table>
    <p style="color:#6B6B5B;">We'll send you tracking details soon!</p>
  `);

const processingTemplate = (order) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#2D5016;">We're Processing Your Order</h2>
    <p>Your order is being carefully packed by our team.</p>
    <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
      <p style="margin:0.5rem 0;"><strong>Order ID:</strong> #${order._id}</p>
      <p style="margin:0.5rem 0;"><strong>Status:</strong> <span style="color:#8B7355;">Processing</span></p>
    </div>
    <p style="color:#6B6B5B;">Next step: Shipment notification coming soon!</p>
  `);

const shippedTemplate = (order, trackingNumber) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#2D5016;">Your Order is On the Way!</h2>
    <p>Great news! Your package has been shipped.</p>
    <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
      <p style="margin:0.5rem 0;"><strong>Order ID:</strong> #${order._id}</p>
      <p style="margin:0.5rem 0;"><strong>Tracking Number:</strong> ${trackingNumber || 'Coming soon'}</p>
    </div>
    <p style="color:#6B6B5B;">Estimated delivery: 3–5 business days</p>
  `);

const deliveredTemplate = (order) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#2D5016;">Order Delivered!</h2>
    <p>We hope you love your HerbStore products!</p>
    <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
      <p style="margin:0.5rem 0;"><strong>Order ID:</strong> #${order._id}</p>
      <p style="margin:0.5rem 0;"><strong>Delivered on:</strong> ${new Date().toLocaleDateString()}</p>
    </div>
    <p style="margin:1rem 0;"><strong>We'd love your feedback!</strong></p>
    <p><a href="${process.env.CLIENT_URL || 'https://example.com'}/product/${order.orderItems?.[0]?.product}" style="background:#2D5016;color:#FFF;padding:0.75rem 1.5rem;border-radius:4px;text-decoration:none;">Leave a Review</a></p>
  `);

const cancelledTemplate = (order, reason) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#a94442;">Order Cancelled</h2>
    <p>Your order has been cancelled.</p>
    <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
      <p style="margin:0.5rem 0;"><strong>Order ID:</strong> #${order._id}</p>
      ${reason ? `<p style="margin:0.5rem 0;"><strong>Reason:</strong> ${reason}</p>` : ''}
      <p style="margin:0.5rem 0;"><strong>Amount:</strong> ₹${order.totalAmount?.toFixed(2)}</p>
    </div>
    <p style="color:#6B6B5B;">Refunds typically process within 5–7 business days.</p>
  `);

const newOrderAlertTemplate = (order, customerName, customerEmail) =>
  baseTemplate(`
    <h2 style="margin-top:0;color:#2D5016;">New Order Received</h2>
    <p>A new order has just come in.</p>
    <table style="width:100%;border-collapse:collapse;margin:1rem 0;">
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Order ID:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">#${order._id}</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Customer:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">${escapeHtml(customerName)} (${escapeHtml(customerEmail)})</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Items:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">${order.orderItems?.length || 0} item(s)</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;"><strong>Payment:</strong></td>
        <td style="padding:0.5rem;border-bottom:1px solid #E0DDD5;">${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid Online'}</td>
      </tr>
      <tr>
        <td style="padding:0.5rem;"><strong>Total:</strong></td>
        <td style="padding:0.5rem;">₹${order.totalAmount?.toFixed(2)}</td>
      </tr>
    </table>
    <p><a href="${process.env.CLIENT_URL || 'https://example.com'}/admin/orders" style="background:#2D5016;color:#FFF;padding:0.75rem 1.5rem;border-radius:4px;text-decoration:none;">View in Admin</a></p>
  `);


export const sendOrderConfirmation = async (userEmail, _userName, order) => {
  if (!smtpReady()) return;

  let attachments;
  try {
    const settings = await Settings.findOne().lean();
    const pdf = await generateInvoiceBuffer(order, settings);
    attachments = [{
      filename:    `${invoiceNumberFor(order)}.pdf`,
      content:     pdf,
      contentType: 'application/pdf',
    }];
  } catch (err) {
    logger.error(`Invoice generation failed for order ${order._id}, sending confirmation without attachment: ${err.message}`);
  }

  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Order Confirmed! #${String(order._id).slice(-6)} — HerbStore`,
      html:    orderConfirmationTemplate({
        _id:         order._id,
        items:       order.orderItems,
        totalAmount: order.totalAmount,
      }),
      attachments,
    });
  } catch (err) {
    logger.error(`sendOrderConfirmation failed: ${err.message}`);
  }
};

export const sendOrderProcessing = async (order, userEmail) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Order Processing #${order._id} — HerbStore`,
      html:    processingTemplate(order),
    });
  } catch (err) {
    logger.error(`sendOrderProcessing failed: ${err.message}`);
  }
};

export const sendOrderShipped = async (order, userEmail, trackingNumber) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Order Shipped! #${order._id} — HerbStore`,
      html:    shippedTemplate(order, trackingNumber),
    });
  } catch (err) {
    logger.error(`sendOrderShipped failed: ${err.message}`);
  }
};

export const sendOrderDelivered = async (order, userEmail) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Order Delivered! #${order._id} — HerbStore`,
      html:    deliveredTemplate(order),
    });
  } catch (err) {
    logger.error(`sendOrderDelivered failed: ${err.message}`);
  }
};

export const sendOrderCancelled = async (order, userEmail, reason) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Order Cancelled #${order._id} — HerbStore`,
      html:    cancelledTemplate(order, reason),
    });
  } catch (err) {
    logger.error(`sendOrderCancelled failed: ${err.message}`);
  }
};

export const sendLowStockAlert = async (product) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL,
      subject: `⚠️ Low Stock Alert: ${product.name}`,
      html: baseTemplate(`
        <h2 style="margin-top:0;color:#856404;">Low Stock Alert</h2>
        <p>The following product is running low:</p>
        <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
          <p style="margin:0.5rem 0;"><strong>Product:</strong> ${product.name}</p>
          <p style="margin:0.5rem 0;"><strong>Stock:</strong> <span style="color:#d9534f;">${product.stock}</span></p>
          <p style="margin:0.5rem 0;"><strong>ID:</strong> ${product._id}</p>
        </div>
        <p><a href="${process.env.CLIENT_URL || 'https://example.com'}/admin/products" style="background:#2D5016;color:#FFF;padding:0.75rem 1.5rem;border-radius:4px;text-decoration:none;">Update Inventory</a></p>
      `),
    });
  } catch (err) {
    logger.error(`sendLowStockAlert failed: ${err.message}`);
  }
};

export const sendNewOrderAlert = async (order, customerName, customerEmail) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL,
      subject: `New Order #${String(order._id).slice(-6)} — ₹${order.totalAmount?.toFixed(2)}`,
      html:    newOrderAlertTemplate(order, customerName, customerEmail),
    });
  } catch (err) {
    logger.error(`sendNewOrderAlert failed: ${err.message}`);
  }
};

export const sendRefundConfirmation = async (order, userEmail, refundId) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      userEmail,
      subject: `Refund Processed #${order._id} — HerbStore`,
      html: baseTemplate(`
        <h2 style="margin-top:0;color:#2D5016;">Refund Initiated</h2>
        <p>Your refund for order #${order._id} has been processed.</p>
        <div style="background:#FFF;padding:1rem;border-radius:4px;margin:1rem 0;">
          <p style="margin:0.5rem 0;"><strong>Refund ID:</strong> ${refundId}</p>
          <p style="margin:0.5rem 0;"><strong>Amount:</strong> ₹${order.totalAmount?.toFixed(2)}</p>
        </div>
        <p style="color:#6B6B5B;">Funds typically arrive within 5–7 business days.</p>
      `),
    });
  } catch (err) {
    logger.error(`sendRefundConfirmation failed: ${err.message}`);
  }
};

export const sendResetEmail = async (email, resetUrl) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      email,
      subject: 'Password Reset — HerbStore',
      html: baseTemplate(`
        <h2 style="margin-top:0;color:#2D5016;">Password Reset</h2>
        <p>Click the button below to reset your password. This link expires in <strong>30 minutes</strong>.</p>
        <p><a href="${resetUrl}" style="background:#2D5016;color:#FFF;padding:0.75rem 1.5rem;border-radius:4px;text-decoration:none;">Reset Password</a></p>
        <p style="color:#6B6B5B;font-size:0.9rem;">Requested on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} IST. If you didn't request this, you can safely ignore this email.</p>
      `),
    });
  } catch (err) {
    logger.error(`sendResetEmail failed: ${err.message}`);
    throw err;
  }
};

export const sendVerificationEmail = async (email, name, verifyUrl) => {
  if (!smtpReady()) return;
  try {
    await transporter.sendMail({
      from:    from(),
      to:      email,
      subject: 'Verify Your Email — HerbStore',
      html: baseTemplate(`
        <h2 style="margin-top:0;color:#2D5016;">Welcome, ${escapeHtml(name)}!</h2>
        <p>Please verify your email address to activate your account.</p>
        <p style="margin:1.5rem 0;">
          <a href="${verifyUrl}" style="background:#2D5016;color:#FFF;padding:0.75rem 1.5rem;border-radius:4px;text-decoration:none;">
            Verify Email
          </a>
        </p>
        <p style="color:#6B6B5B;font-size:0.9rem;">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
      `),
    });
  } catch (err) {
    logger.error(`sendVerificationEmail failed: ${err.message}`);
  }
};
