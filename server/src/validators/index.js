const { body, param, query } = require('express-validator');
const { STATUSES } = require('../models/Application');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
  body('email').trim().isEmail().withMessage('A valid email is required').toLowerCase(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

const idRule = [param('id').isMongoId().withMessage('Invalid application id')];

// For create, company and role are required. For update, every field is optional
// but if present it must still be valid.
function applicationRules({ partial }) {
  const req = (chain) => (partial ? chain.optional() : chain);
  return [
    req(body('company')).isString().trim().notEmpty().withMessage('Company is required')
      .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
    req(body('role')).isString().trim().notEmpty().withMessage('Role is required')
      .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('location').optional().isString().trim().isLength({ max: 100 }),
    body('jobLink').optional({ values: 'falsy' }).trim()
      .isURL({ require_protocol: true }).withMessage('Job link must be a full URL (https://...)'),
    body('appliedDate').optional({ values: 'falsy' }).isISO8601().withMessage('Applied date must be a valid date'),
    body('followUpDate').optional({ values: 'falsy' }).isISO8601().withMessage('Follow-up date must be a valid date'),
    body('notes').optional().isString().isLength({ max: 2000 }).withMessage('Notes must be at most 2000 characters'),
  ];
}

const listRules = [
  query('status').optional().isIn(STATUSES).withMessage('Unknown status filter'),
  query('sort').optional().isIn(['newest', 'oldest', 'applied', 'company']).withMessage('Unknown sort option'),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50'),
];

module.exports = {
  registerRules,
  loginRules,
  idRule,
  createRules: applicationRules({ partial: false }),
  updateRules: applicationRules({ partial: true }),
  listRules,
};
