const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidation = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be 2 to 50 characters'),
    body('description').optional().trim().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
  ],
  handleValidation,
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be 2 to 50 characters'),
    body('description').optional().trim().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
    body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  ],
  handleValidation,
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
