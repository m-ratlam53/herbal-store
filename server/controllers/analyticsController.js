import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Newsletter from '../models/Newsletter.js';
import Contact from '../models/Contact.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thirtyDaysAgo = new Date(startOfToday);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

  const [
    revTodayAgg,
    revMonthAgg,
    ordersToday,
    ordersMonth,
    customerCount,
    newsletterCount,
    unreadMessages,
    dailyRevenue,
    dailyOrders,
    topProducts,
    topCategories,
    recentOrders,
    paidTotalsAgg,
    repeatAgg,
    customersWithOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { isPaid: true, paidAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $match: { isPaid: true, paidAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    User.countDocuments({ role: 'user' }),
    Newsletter.countDocuments(),
    Contact.countDocuments({ isRead: false }),
    Order.aggregate([
      { $match: { isPaid: true, paidAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.product',
          name: { $first: '$orderItems.name' },
          totalRevenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } },
          totalQuantity: { $sum: '$orderItems.quantity' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: '$orderItems' },
      {
        $lookup: {
          from: 'products',
          localField: 'orderItems.product',
          foreignField: '_id',
          as: 'productData',
        },
      },
      { $unwind: { path: '$productData', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$productData.categories', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$productData.categories', 'uncategorized'] },
          totalRevenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } },
          totalQuantity: { $sum: '$orderItems.quantity' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 8 },
    ]),
    Order.find({})
      .populate('user', 'name email')
      .sort('-createdAt')
      .limit(10)
      .select('_id user totalAmount orderStatus createdAt paymentMethod'),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $count: 'repeatCount' },
    ]),
    Order.distinct('user', { isPaid: true }),
  ]);

  const revenueToday = revTodayAgg[0]?.total || 0;
  const revenueMonth = revMonthAgg[0]?.total || 0;
  const avgOrderValue = paidTotalsAgg[0]?.count
    ? paidTotalsAgg[0].total / paidTotalsAgg[0].count
    : 0;
  const repeatCount = repeatAgg[0]?.repeatCount || 0;
  const repeatCustomerPct = customersWithOrders.length
    ? Number(((repeatCount / customersWithOrders.length) * 100).toFixed(1))
    : 0;

  const revenueByDay = {};
  dailyRevenue.forEach((d) => { revenueByDay[d._id] = d.revenue; });
  const ordersByDay = {};
  dailyOrders.forEach((d) => { ordersByDay[d._id] = d.count; });

  const last30Days = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    last30Days.push({
      date: key.slice(5),
      revenue: revenueByDay[key] || 0,
      orders: ordersByDay[key] || 0,
    });
  }

  res.json({
    kpis: {
      revenueToday,
      revenueMonth,
      ordersToday,
      ordersMonth,
      customerCount,
      newsletterCount,
      unreadMessages,
      avgOrderValue,
      repeatCustomerPct,
    },
    charts: { last30Days },
    tables: { topProducts, topCategories, recentOrders },
  });
});
