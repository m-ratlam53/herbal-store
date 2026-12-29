import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

const csvSafe = (v) => {
  const s = String(v ?? '');
  return /^["=+\-@\t\r]/.test(s) ? `'${s}` : s;
};

export const dashboard = asyncHandler(async (req, res) => {
  const [revenueResult] = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const revenue = revenueResult?.total || 0;
  const orderCount = await Order.countDocuments();
  const productCount = await Product.countDocuments();
  const userCount = await User.countDocuments({ role: 'user' });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentOrders = await Order.find({
    createdAt: { $gte: thirtyDaysAgo },
    isPaid: true,
  }).select('totalAmount createdAt');

  const salesByDay = {};
  recentOrders.forEach((o) => {
    const d = o.createdAt.toISOString().slice(0, 10);
    salesByDay[d] = (salesByDay[d] || 0) + (o.totalAmount || 0);
  });

  res.json({
    revenue,
    orderCount,
    productCount,
    customerCount: userCount,
    salesByDay,
  });
});

export const customers = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const skip  = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find({ role: 'user' })
      .select('-password')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    User.countDocuments({ role: 'user' }),
  ]);

  res.json({ users, page, pages: Math.ceil(total / limit), total });
});

export const inventory = asyncHandler(async (req, res) => {
  const low = await Product.find({
    status: 'active',
    $or: [{ stock: { $lte: 10 } }, { 'variants.stock': { $lte: 10 } }],
  }).limit(50);
  res.json(low);
});

export const exportOrdersCSV = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(1000);

  const headers = ['Order ID', 'Customer Name', 'Email', 'Total Amount', 'Status', 'Payment Method', 'Date', 'Tracking Number'];
  
  const rows = orders.map(o => [
    String(o._id),
    o.shippingAddress?.fullName || o.user?.name || '',
    o.user?.email || '',
    o.totalAmount?.toString() || '0',
    o.orderStatus,
    o.paymentMethod,
    new Date(o.createdAt).toISOString().split('T')[0],
    o.trackingNumber || '',
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${csvSafe(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=orders-${new Date().toISOString().split('T')[0]}.csv`);
  res.send(csv);
});

export const exportProductsCSV = asyncHandler(async (req, res) => {
  const products = await Product.find({}).sort('-createdAt').limit(1000);

  const headers = ['Product Name', 'Category', 'Price', 'MRP', 'Stock', 'Status', 'Featured', 'Created Date'];
  
  const rows = products.map(p => [
    p.name,
    (p.categories || []).join('; '),
    p.price?.toString() || '0',
    p.mrp?.toString() || '0',
    p.stock?.toString() || '0',
    p.status,
    p.isFeatured ? 'Yes' : 'No',
    new Date(p.createdAt).toISOString().split('T')[0],
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${csvSafe(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=products-${new Date().toISOString().split('T')[0]}.csv`);
  res.send(csv);
});

export const exportCustomersCSV = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'user' }).select('name email phone createdAt').sort('-createdAt').limit(1000);

  const headers = ['Name', 'Email', 'Phone', 'Joined Date'];
  
  const rows = users.map(u => [
    u.name,
    u.email,
    u.phone || '',
    new Date(u.createdAt).toISOString().split('T')[0],
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${csvSafe(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=customers-${new Date().toISOString().split('T')[0]}.csv`);
  res.send(csv);
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 50);
  const skip  = (page - 1) * limit;

  const filter = {};
  if (req.query.entityType) filter.entityType = req.query.entityType;
  if (req.query.adminId)    filter.adminId    = req.query.adminId;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('adminId', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.json({ logs, page, pages: Math.ceil(total / limit), total });
});
