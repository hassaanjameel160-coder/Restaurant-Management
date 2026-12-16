const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidation = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('items').isArray({ min: 1 }).withMessage('Cart cannot be empty'),
    body('items.*.foodId').notEmpty().withMessage('Invalid food item in cart'),
    body('items.*.quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50'),
    body('fulfillmentType').optional().isIn(['Delivery', 'Pickup', 'Dine-In']).withMessage('Invalid fulfillment type'),
    body('contactPhone').trim().isLength({ min: 6, max: 25 }).withMessage('Valid contact phone is required'),
    body('paymentMethod').isIn(['COD', 'ONLINE_MOCK']).withMessage('Invalid payment method'),
    body('notes').optional().trim().isLength({ max: 300 }).withMessage('Notes cannot exceed 300 characters'),
  ],
  handleValidation,
  createOrder
);

router.get('/my', protect, getMyOrders);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/cancel', protect, cancelMyOrder);

router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  [
    body('orderStatus')
      .isIn(['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered', 'Rejected'])
      .withMessage('Invalid order status'),
  ],
  handleValidation,
  updateOrderStatus
);

router.patch(
  '/:id/payment-status',
  protect,
  authorize('admin'),
  [
    body('paymentStatus')
      .isIn(['Pending', 'Paid', 'Failed', 'Refunded'])
      .withMessage('Invalid payment status'),
  ],
  handleValidation,
  updatePaymentStatus
);

module.exports = router;
