const crypto = require('crypto');
const Order = require('../models/Order');
const Food = require('../models/Food');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_ADMIN_TRANSITIONS = {
  Pending: ['Confirmed', 'Rejected'],
  Confirmed: ['Preparing', 'Ready', 'Out for Delivery', 'Delivered'],
  Preparing: ['Ready', 'Out for Delivery', 'Delivered'],
  Ready: ['Out for Delivery', 'Delivered'],
  'Out for Delivery': ['Delivered'],
  Delivered: [],
  Rejected: [],
  Cancelled: [],
};

const SANDBOX_CARD_PRESETS = {
  VISA_4242: { brand: 'Demo Visa', last4: '4242', outcome: 'SUCCESS' },
  MASTERCARD_5555: { brand: 'Demo Mastercard', last4: '5555', outcome: 'SUCCESS' },
  DECLINED_0002: { brand: 'Demo Card (Declined)', last4: '0002', outcome: 'FAIL' },
};

const generateOrderNumber = () => {
  const shortTime = Date.now().toString().slice(-6);
  const rand = crypto.randomInt(100, 999);
  return `ORD-${shortTime}-${rand}`;
};

// POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    fulfillmentType = 'Delivery',
    deliveryAddress = '',
    contactPhone,
    notes = '',
    paymentMethod,
    mockCardPreset = 'VISA_4242',
  } = req.body;

  if (fulfillmentType === 'Delivery' && (!deliveryAddress || deliveryAddress.trim().length < 5)) {
    return res.status(400).json({ message: 'Please provide a valid delivery address.' });
  }

  const foodIds = items.map((item) => item.foodId);
  const foods = await Food.find({ _id: { $in: foodIds } });
  const foodMap = new Map(foods.map((f) => [String(f._id), f]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const food = foodMap.get(String(item.foodId));
    if (!food) {
      return res.status(400).json({ message: 'One or more selected menu items no longer exist.' });
    }
    if (!food.isAvailable) {
      return res.status(400).json({ message: `"${food.name}" is currently unavailable.` });
    }
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ message: `Invalid quantity for "${food.name}".` });
    }

    subtotal += food.price * qty;
    orderItems.push({
      food: food._id,
      name: food.name,
      price: food.price,
      quantity: qty,
      image: food.image,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const deliveryFee = fulfillmentType === 'Delivery' && subtotal < 35 ? 3.5 : 0;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const totalAmount = Number((subtotal + deliveryFee + tax).toFixed(2));

  let paymentStatus = 'Pending';
  let mockPaymentDetails = {};

  if (paymentMethod === 'ONLINE_MOCK') {
    const preset = SANDBOX_CARD_PRESETS[mockCardPreset] || SANDBOX_CARD_PRESETS.VISA_4242;
    if (preset.outcome === 'FAIL') {
      return res.status(402).json({
        message:
          'Demo payment declined (Sandbox Simulation). Select an approved test card or switch to Cash on Delivery.',
      });
    }

    paymentStatus = 'Paid';
    mockPaymentDetails = {
      brand: preset.brand,
      last4: preset.last4,
      transactionId: `TXN-MOCK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      simulatedOutcome: 'APPROVED',
      paidAt: new Date(),
    };
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customer: req.user._id,
    items: orderItems,
    fulfillmentType,
    deliveryAddress: fulfillmentType === 'Delivery' ? deliveryAddress.trim() : '',
    contactPhone: contactPhone.trim(),
    notes: notes.trim(),
    subtotal,
    deliveryFee,
    tax,
    totalAmount,
    paymentMethod,
    paymentStatus,
    mockPaymentDetails,
    orderStatus: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note:
          paymentMethod === 'ONLINE_MOCK'
            ? 'Order placed with verified demo online payment'
            : 'Order placed with Cash on Delivery',
        updatedBy: req.user.name,
        timestamp: new Date(),
      },
    ],
  });

  res.status(201).json({
    message: 'Order placed successfully!',
    order,
  });
});

// GET /api/orders/my
const getMyOrders = asyncHandler(async (req, res) => {
  const filter = { customer: req.user._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.orderStatus = req.query.status;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email phone address');
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const isOwner = String(order.customer._id) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied.' });
  }

  res.json({ order });
});

// PATCH /api/orders/:id/cancel (Customer cancels Pending order)
const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  if (String(order.customer) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied.' });
  }

  if (order.orderStatus !== 'Pending') {
    return res.status(400).json({
      message: `Only pending orders can be cancelled. Current status is "${order.orderStatus}".`,
    });
  }

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body.reason || 'Cancelled by customer while pending',
    updatedBy: req.user.name,
    timestamp: new Date(),
  });

  await order.save();
  res.json({ message: 'Order cancelled successfully.', order });
});

// GET /api/orders (Admin)
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, paymentStatus, search } = req.query;
  const filter = {};

  if (status && status !== 'All') filter.orderStatus = status;
  if (paymentStatus && paymentStatus !== 'All') filter.paymentStatus = paymentStatus;

  let orders = await Order.find(filter)
    .populate('customer', 'name email phone address')
    .sort({ createdAt: -1 });

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    orders = orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer?.name?.toLowerCase().includes(q) ||
        o.customer?.email?.toLowerCase().includes(q) ||
        o.contactPhone.toLowerCase().includes(q)
    );
  }

  res.json({ orders, count: orders.length });
});

// PATCH /api/orders/:id/status (Admin)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, rejectionReason = '', note = '' } = req.body;
  const order = await Order.findById(req.params.id).populate('customer', 'name email phone');

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const allowed = ALLOWED_ADMIN_TRANSITIONS[order.orderStatus] || [];
  if (!allowed.includes(orderStatus)) {
    return res.status(400).json({
      message: `Cannot change status from "${order.orderStatus}" to "${orderStatus}".`,
    });
  }

  order.orderStatus = orderStatus;
  if (orderStatus === 'Rejected') {
    order.rejectionReason = rejectionReason.trim() || 'Rejected by restaurant';
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
  }

  // Auto-mark COD orders Paid when Delivered if still Pending
  if (orderStatus === 'Delivered' && order.paymentMethod === 'COD' && order.paymentStatus === 'Pending') {
    order.paymentStatus = 'Paid';
  }

  order.statusHistory.push({
    status: orderStatus,
    note: note.trim() || (orderStatus === 'Rejected' ? order.rejectionReason : `Updated to ${orderStatus}`),
    updatedBy: req.user.name,
    timestamp: new Date(),
  });

  await order.save();
  res.json({ message: `Order ${order.orderNumber} updated to ${orderStatus}`, order });
});

// PATCH /api/orders/:id/payment-status (Admin)
const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;
  const validStatuses = ['Pending', 'Paid', 'Failed', 'Refunded'];
  if (!validStatuses.includes(paymentStatus)) {
    return res.status(400).json({ message: 'Invalid payment status.' });
  }

  const order = await Order.findById(req.params.id).populate('customer', 'name email phone');
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  order.paymentStatus = paymentStatus;
  order.statusHistory.push({
    status: order.orderStatus,
    note: `Payment status updated to ${paymentStatus}`,
    updatedBy: req.user.name,
    timestamp: new Date(),
  });

  await order.save();
  res.json({ message: `Payment status updated to ${paymentStatus}`, order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
};
