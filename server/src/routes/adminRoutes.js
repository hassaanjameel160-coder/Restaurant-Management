const express = require('express');
const {
  getDashboardStats,
  getCustomers,
  getCustomerDetails,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerDetails);

module.exports = router;
