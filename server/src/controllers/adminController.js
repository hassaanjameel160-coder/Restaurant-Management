const User = require('../models/User');
const Food = require('../models/Food');
const Category = require('../models/Category');
const Order = require('../models/Order');
const CheckIn = require('../models/CheckIn');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    pendingOrders,
    activeOrders,
    deliveredOrders,
    totalFoods,
    availableFoods,
    totalCategories,
    totalCustomers,
    activeCheckIns,
    revenueAgg,
    statusBreakdown,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: 'Pending' }),
    Order.countDocuments({
      orderStatus: { $in: ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery'] },
    }),
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Food.countDocuments(),
    Food.countDocuments({ isAvailable: true }),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    CheckIn.countDocuments({ status: 'Active' }),
    Order.aggregate([
      {
        $match: {
          orderStatus: { $nin: ['Cancelled', 'Rejected'] },
        },
      },
      {
        $group: {
          _id: null,
          grossRevenue: { $sum: '$totalAmount' },
          paidRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const revenue = revenueAgg[0] || { grossRevenue: 0, paidRevenue: 0 };

  res.json({
    stats: {
      totalOrders,
      pendingOrders,
      activeOrders,
      deliveredOrders,
      totalRevenue: Number((revenue.grossRevenue || 0).toFixed(2)),
      paidRevenue: Number((revenue.paidRevenue || 0).toFixed(2)),
      totalFoods,
      availableFoods,
      totalCategories,
      totalCustomers,
      activeCheckIns,
    },
    statusBreakdown: statusBreakdown.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    recentOrders,
  });
});

// GET /api/admin/customers
const getCustomers = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const filter = { role: 'customer' };

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const customers = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();

  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$customer',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [
              { $not: [{ $in: ['$orderStatus', ['Cancelled', 'Rejected']] }] },
              '$totalAmount',
              0,
            ],
          },
        },
        lastOrderAt: { $max: '$createdAt' },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));

  const enriched = customers.map((c) => {
    const s = statsMap.get(String(c._id));
    return {
      ...c,
      orderCount: s?.orderCount || 0,
      totalSpent: Number((s?.totalSpent || 0).toFixed(2)),
      lastOrderAt: s?.lastOrderAt || null,
    };
  });

  res.json({ customers: enriched, count: enriched.length });
});

// GET /api/admin/customers/:id
const getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).select('-password');
  if (!customer) {
    return res.status(404).json({ message: 'Customer not found.' });
  }

  const [orders, checkIns] = await Promise.all([
    Order.find({ customer: customer._id }).sort({ createdAt: -1 }),
    CheckIn.find({ customer: customer._id }).sort({ checkedInAt: -1 }).limit(10),
  ]);

  const totalSpent = orders
    .filter((o) => !['Cancelled', 'Rejected'].includes(o.orderStatus))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    customer,
    orders,
    checkIns,
    summary: {
      totalOrders: orders.length,
      totalSpent: Number(totalSpent.toFixed(2)),
    },
  });
});

module.exports = {
  getDashboardStats,
  getCustomers,
  getCustomerDetails,
};
