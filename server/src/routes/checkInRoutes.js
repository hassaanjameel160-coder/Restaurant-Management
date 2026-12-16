const express = require('express');
const { body } = require('express-validator');
const {
  createCheckIn,
  getMyCheckIns,
  checkoutMyCheckIn,
  getAllCheckIns,
  markCheckedOut,
} = require('../controllers/checkInController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidation = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('partySize').isInt({ min: 1, max: 20 }).withMessage('Party size must be between 1 and 20'),
    body('note').optional().trim().isLength({ max: 200 }).withMessage('Note cannot exceed 200 characters'),
  ],
  handleValidation,
  createCheckIn
);

router.get('/my', protect, getMyCheckIns);
router.patch('/my/checkout', protect, checkoutMyCheckIn);

router.get('/', protect, authorize('admin'), getAllCheckIns);
router.patch('/:id/checkout', protect, authorize('admin'), markCheckedOut);

module.exports = router;
