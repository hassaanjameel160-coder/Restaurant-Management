const Category = require('../models/Category');
const Food = require('../models/Food');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/categories
const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.activeOnly === 'true') {
    filter.isActive = true;
  }

  const categories = await Category.find(filter).sort({ name: 1 }).lean();

  const counts = await Food.aggregate([
    { $group: { _id: '$category', itemCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.itemCount]));

  const enriched = categories.map((cat) => ({
    ...cat,
    itemCount: countMap.get(String(cat._id)) || 0,
  }));

  res.json({ categories: enriched });
});

// POST /api/categories (Admin)
const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '', isActive = true } = req.body;
  const existing = await Category.findOne({
    name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
  });

  if (existing) {
    return res.status(409).json({ message: 'A category with this name already exists.' });
  }

  const category = await Category.create({ name, description, isActive });
  res.status(201).json({ message: 'Category created', category });
});

// PUT /api/categories/:id (Admin)
const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, isActive } = req.body;
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ message: 'Category not found.' });
  }

  if (name !== undefined && name.trim().toLowerCase() !== category.name.toLowerCase()) {
    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({ message: 'Another category already uses that name.' });
    }
    category.name = name;
  }

  if (description !== undefined) category.description = description;
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();
  res.json({ message: 'Category updated', category });
});

// DELETE /api/categories/:id (Admin)
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Category not found.' });
  }

  const linkedFoods = await Food.countDocuments({ category: category._id });
  if (linkedFoods > 0) {
    return res.status(400).json({
      message: `Cannot delete "${category.name}" because ${linkedFoods} food item(s) belong to it. Reassign or delete those items first.`,
    });
  }

  await category.deleteOne();
  res.json({ message: 'Category deleted' });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
