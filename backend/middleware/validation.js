const { body, param, query, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Teacher validations
const validateTeacher = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('designation')
    .notEmpty().withMessage('Designation is required'),
  body('subject')
    .notEmpty().withMessage('Subject is required'),
  body('qualification')
    .notEmpty().withMessage('Qualification is required'),
  body('dob')
    .isISO8601().withMessage('Invalid date format for DOB')
    .custom((value) => {
      const age = new Date().getFullYear() - new Date(value).getFullYear();
      if (age < 18) {
        throw new Error('Teacher must be at least 18 years old');
      }
      return true;
    }),
  body('doj')
    .isISO8601().withMessage('Invalid date format for DOJ'),
  body('school_section')
    .optional()
    .isIn(['Primary', 'Middle', 'High', 'Senior Secondary'])
    .withMessage('Invalid school section'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email format')
];

// Student validations
const validateStudent = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('class')
    .notEmpty().withMessage('Class is required'),
  body('dob')
    .isISO8601().withMessage('Invalid date format for DOB'),
  body('parent_name')
    .notEmpty().withMessage('Parent name is required'),
  body('address')
    .notEmpty().withMessage('Address is required'),
  body('years_of_admission')
    .optional()
    .isInt({ min: 1, max: 20 }).withMessage('Invalid years of admission')
];

// Parent validations
const validateParent = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('child_name')
    .notEmpty().withMessage('Child name is required'),
  body('working_status')
    .isIn(['working', 'non-working']).withMessage('Invalid working status'),
  body('annual_income')
    .optional()
    .isDecimal({ min: 0 }).withMessage('Annual income must be a positive number')
];

// ID param validation
const validateId = [
  param('id')
    .isUUID().withMessage('Invalid ID format')
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt()
];

module.exports = {
  validateRequest,
  validateTeacher,
  validateStudent,
  validateParent,
  validateId,
  validatePagination
};