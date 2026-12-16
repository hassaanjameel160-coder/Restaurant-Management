const CheckIn = require('../models/CheckIn');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/checkins (Customer)
const createCheckIn = asyncHandler(async (req, res) => {
  const { partySize, note = '' } = req.body;

  const existingActive = await CheckIn.findOne({
    customer: req.user._id,
    status: 'Active',
  });

  if (existingActive) {
    return res.status(409).json({
      message: 'You already have an active restaurant check-in.',
      checkIn: existingActive,
    });
  }

  const checkIn = await CheckIn.create({
    customer: req.user._id,
    partySize: Number(partySize),
    note: note.trim(),
    status: 'Active',
    checkedInAt: new Date(),
  });

  res.status(201).json({
    message: 'Checked in! Welcome to Spice Haven.',
    checkIn,
  });
});

// GET /api/checkins/my (Customer)
const getMyCheckIns = asyncHandler(async (req, res) => {
  const activeCheckIn = await CheckIn.findOne({
    customer: req.user._id,
    status: 'Active',
  });

  const history = await CheckIn.find({
    customer: req.user._id,
    status: 'CheckedOut',
  })
    .sort({ checkedInAt: -1 })
    .limit(10);

  res.json({ activeCheckIn, history });
});

// PATCH /api/checkins/my/checkout (Customer)
const checkoutMyCheckIn = asyncHandler(async (req, res) => {
  const checkIn = await CheckIn.findOne({
    customer: req.user._id,
    status: 'Active',
  });

  if (!checkIn) {
    return res.status(404).json({ message: 'No active check-in found.' });
  }

  checkIn.status = 'CheckedOut';
  checkIn.checkedOutAt = new Date();
  await checkIn.save();

  res.json({ message: 'You have checked out. Thank you for visiting!', checkIn });
});

// GET /api/checkins (Admin)
const getAllCheckIns = asyncHandler(async (req, res) => {
  const { status = 'Active' } = req.query;
  const filter = {};
  if (status && status !== 'All') {
    filter.status = status;
  }

  const checkIns = await CheckIn.find(filter)
    .populate('customer', 'name email phone')
    .sort({ checkedInAt: -1 });

  res.json({ checkIns, count: checkIns.length });
});

// PATCH /api/checkins/:id/checkout (Admin)
const markCheckedOut = asyncHandler(async (req, res) => {
  const checkIn = await CheckIn.findById(req.params.id).populate('customer', 'name email phone');
  if (!checkIn) {
    return res.status(404).json({ message: 'Check-in record not found.' });
  }

  if (checkIn.status === 'CheckedOut') {
    return res.status(400).json({ message: 'Customer is already checked out.' });
  }

  checkIn.status = 'CheckedOut';
  checkIn.checkedOutAt = new Date();
  await checkIn.save();

  res.json({
    message: `${checkIn.customer?.name || 'Customer'} marked as checked out.`,
    checkIn,
  });
});

module.exports = {
  createCheckIn,
  getMyCheckIns,
  checkoutMyCheckIn,
  getAllCheckIns,
  markCheckedOut,
};
