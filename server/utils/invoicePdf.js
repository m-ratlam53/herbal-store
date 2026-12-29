import PDFDocument from 'pdfkit';
import logger from './logger.js';

export function invoiceNumberFor(order) {
  const year = new Date(order.createdAt).getFullYear();
  const shortId = String(order._id).slice(-8).toUpperCase();
  return `INV-${year}-${shortId}`;
}

const money = (n) => `Rs. ${(Number(n) || 0).toFixed(2)}`;

export async function generateInvoiceBuffer(order, settings) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const chunks = [];

  const done = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const storeName = settings?.storeName || 'HerbStore';
  const logoUrl = settings?.branding?.logo?.url;
  let headerX = 50;

  if (logoUrl) {
    try {
      const res = await fetch(logoUrl);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        doc.image(buf, 50, 45, { width: 70 });
        headerX = 135;
      }
    } catch (err) {
      logger.warn(`Invoice logo fetch failed for order ${order._id}, continuing without it: ${err.message}`);
    }
  }

  doc.fontSize(18).font('Helvetica-Bold').fillColor('#2D5016').text(storeName, headerX, 50);
  doc.fontSize(9).font('Helvetica').fillColor('#555');
  const contactLines = [settings?.storeEmail, settings?.storePhone].filter(Boolean);
  if (contactLines.length) doc.text(contactLines.join('  |  '), headerX, 72);
  const regLines = [
    settings?.gstNumber ? `GSTIN: ${settings.gstNumber}` : null,
    settings?.fssaiNumber ? `FSSAI: ${settings.fssaiNumber}` : null,
  ].filter(Boolean);
  if (regLines.length) doc.text(regLines.join('  |  '), headerX, 86);

  doc.moveTo(50, 115).lineTo(545, 115).strokeColor('#E0DDD5').stroke();

  const metaTop = 130;
  doc.fontSize(14).font('Helvetica-Bold').fillColor('#000').text('TAX INVOICE', 50, metaTop);
  doc.fontSize(9).font('Helvetica').fillColor('#333')
    .text(`Invoice No: ${invoiceNumberFor(order)}`, 50, metaTop + 22)
    .text(`Order ID: #${String(order._id).slice(-8).toUpperCase()}`, 50, metaTop + 36)
    .text(`Order Date: ${new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 50, metaTop + 50)
    .text(`Payment Method: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'}`, 50, metaTop + 64);

  const addr = order.shippingAddress || {};
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#000').text('Bill / Ship To', 320, metaTop);
  doc.font('Helvetica').fillColor('#333')
    .text(addr.fullName || '', 320, metaTop + 14)
    .text(addr.line1 || '', 320, metaTop + 28)
    .text(addr.line2 || '', 320, metaTop + 28 + (addr.line1 ? 14 : 0), { width: 0 });

  let addrY = metaTop + 28 + (addr.line1 ? 14 : 0) + (addr.line2 ? 14 : 0);
  doc.text(`${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}`, 320, addrY);
  doc.text(`Phone: ${addr.phone || ''}`, 320, addrY + 14);

  let y = 240;
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#fff');
  doc.rect(50, y, 495, 20).fill('#2D5016');
  doc.fillColor('#fff')
    .text('Item', 58, y + 6)
    .text('Qty', 340, y + 6, { width: 40, align: 'right' })
    .text('Unit Price', 390, y + 6, { width: 70, align: 'right' })
    .text('Line Total', 470, y + 6, { width: 68, align: 'right' });
  y += 20;

  doc.font('Helvetica').fillColor('#000');
  for (const item of order.orderItems || []) {
    const rowHeight = 20;
    doc.fontSize(9)
      .text(item.variant ? `${item.name} (${item.variant})` : item.name, 58, y + 6, { width: 270 })
      .text(String(item.quantity), 340, y + 6, { width: 40, align: 'right' })
      .text(money(item.price), 390, y + 6, { width: 70, align: 'right' })
      .text(money(item.price * item.quantity), 470, y + 6, { width: 68, align: 'right' });
    doc.moveTo(50, y + rowHeight).lineTo(545, y + rowHeight).strokeColor('#E0DDD5').stroke();
    y += rowHeight;
  }

  y += 14;
  const totalsLine = (label, value, opts = {}) => {
    doc.fontSize(opts.bold ? 11 : 9).font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fillColor('#000')
      .text(label, 350, y, { width: 110, align: 'left' })
      .text(value, 460, y, { width: 78, align: 'right' });
    y += opts.bold ? 20 : 16;
  };

  totalsLine('Subtotal', money(order.subtotal));
  totalsLine('Shipping', order.deliveryCharge > 0 ? money(order.deliveryCharge) : 'FREE');
  if (order.discountAmount > 0) totalsLine('Discount', `- ${money(order.discountAmount)}`);
  doc.moveTo(350, y).lineTo(545, y).strokeColor('#333').stroke();
  y += 6;
  totalsLine('Grand Total', money(order.totalAmount), { bold: true });

  doc.fontSize(8).font('Helvetica-Oblique').fillColor('#6B6B5B')
    .text('Prices are inclusive of all applicable taxes.', 50, 760, { width: 495, align: 'center' });

  doc.end();
  return done;
}
