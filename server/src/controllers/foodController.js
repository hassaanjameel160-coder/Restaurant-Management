const Food = require('../models/Food');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/foods
const getFoods = asyncHandler(async (req, res) => {
  const { search, category, available, featured, sort = 'featured' } = req.query;
  const filter = {};

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (available === 'true') filter.isAvailable = true;
  if (available === 'false') filter.isAvailable = false;
  if (featured === 'true') filter.isFeatured = true;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { tags: regex }];
  }

  let sortObj = { isFeatured: -1, createdAt: -1 };
  if (sort === 'price_asc') sortObj = { price: 1 };
  else if (sort === 'price_desc') sortObj = { price: -1 };
  else if (sort === 'name') sortObj = { name: 1 };
  else if (sort === 'newest') sortObj = { createdAt: -1 };

  const foods = await Food.find(filter)
    .populate('category', 'name isActive')
    .sort(sortObj);

  res.json({ foods, count: foods.length });
});

// GET /api/foods/:id
const getFoodById = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id).populate('category', 'name description isActive');
  if (!food) {
    return res.status(404).json({ message: 'Food item not found.' });
  }
  res.json({ food });
});

// POST /api/foods (Admin)
const createFood = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    image = '',
    isAvailable = true,
    isFeatured = false,
    prepTimeMinutes = 20,
    tags = [],
  } = req.body;

  const catExists = await Category.findById(category);
  if (!catExists) {
    return res.status(400).json({ message: 'Selected category does not exist.' });
  }

  const parsedTags = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean)
    : String(tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const food = await Food.create({
    name,
    description,
    price: Number(price),
    category,
    image,
    isAvailable: Boolean(isAvailable),
    isFeatured: Boolean(isFeatured),
    prepTimeMinutes: Number(prepTimeMinutes) || 20,
    tags: parsedTags,
  });

  const populated = await food.populate('category', 'name isActive');
  res.status(201).json({ message: 'Food item added to menu', food: populated });
});

// PUT /api/foods/:id (Admin)
const updateFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    return res.status(404).json({ message: 'Food item not found.' });
  }

  const {
    name,
    description,
    price,
    category,
    image,
    isAvailable,
    isFeatured,
    prepTimeMinutes,
    tags,
  } = req.body;

  if (category !== undefined) {
    const catExists = await Category.findById(category);
    if (!catExists) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }
    food.category = category;
  }

  if (name !== undefined) food.name = name;
  if (description !== undefined) food.description = description;
  if (price !== undefined) food.price = Number(price);
  if (image !== undefined) food.image = image;
  if (isAvailable !== undefined) food.isAvailable = Boolean(isAvailable);
  if (isFeatured !== undefined) food.isFeatured = Boolean(isFeatured);
  if (prepTimeMinutes !== undefined) food.prepTimeMinutes = Number(prepTimeMinutes);
  if (tags !== undefined) {
    food.tags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : String(tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
  }

  await food.save();
  const populated = await food.populate('category', 'name isActive');
  res.json({ message: 'Food item updated', food: populated });
});

// PATCH /api/foods/:id/availability (Admin)
const toggleFoodAvailability = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    return res.status(404).json({ message: 'Food item not found.' });
  }

  if (typeof req.body.isAvailable === 'boolean') {
    food.isAvailable = req.body.isAvailable;
  } else {
    food.isAvailable = !food.isAvailable;
  }

  await food.save();
  const populated = await food.populate('category', 'name isActive');
  res.json({
    message: `"${food.name}" marked as ${food.isAvailable ? 'Available' : 'Unavailable'}`,
    food: populated,
  });
});

// DELETE /api/foods/:id (Admin)
const deleteFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    return res.status(404).json({ message: 'Food item not found.' });
  }

  await food.deleteOne();
  res.json({ message: `"${food.name}" removed from menu` });
});

module.exports = {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
};
