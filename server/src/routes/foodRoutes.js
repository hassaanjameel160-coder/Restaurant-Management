const express = require('express');
const { body } = require('express-validator');
const {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
} = require('../controllers/foodController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidation = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getFoods);
router.get('/:id', getFoodById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Food name must be 2 to 100 characters'),
    body('description').trim().isLength({ min: 5, max: 600 }).withMessage('Description must be 5 to 600 characters'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
    body('category').notEmpty().withMessage('Category is required'),
    body('prepTimeMinutes').optional().isInt({ min: 1, max: 180 }).withMessage('Prep time must be between 1 and 180 minutes'),
  ],
  handleValidation,
  createFood
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Food name must be 2 to 100 characters'),
    body('description').optional().trim().isLength({ min: 5, max: 600 }).withMessage('Description must be 5 to 600 characters'),
    body('price').optional().isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
    body('prepTimeMinutes').optional().isInt({ min: 1, max: 180 }).withMessage('Prep time must be between 1 and 180 minutes'),
  ],
  handleValidation,
  updateFood
);

router.patch('/:id/availability', protect, authorize('admin'), toggleFoodAvailability);
router.delete('/:id', protect, authorize('admin'), deleteFood);

module.exports = router;
