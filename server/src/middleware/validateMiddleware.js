const { validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({
    field: e.path,
    message: e.msg,
  }));

  return res.status(400).json({
    message: errors[0]?.message || 'Validation failed',
    errors,
  });
};

module.exports = handleValidation;
