const { body, validationResult } = require('express-validator');

const userValidation = [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 chars'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8, max: 16 }).matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).*$/).withMessage('Password: 8-16 chars, 1 uppercase, 1 special'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 chars'),
];

const storeValidation = [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 chars'),
  body('email').isEmail().withMessage('Valid email required'),
  body('address').isLength({ max: 400 }).withMessage('Address max 400 chars'),
];

const ratingValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
];

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = { userValidation, storeValidation, ratingValidation, handleValidation };
