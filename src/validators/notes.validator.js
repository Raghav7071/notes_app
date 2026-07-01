import { body, query, param } from 'express-validator';

const tagArrayValidator = (tags) => {
  if (!Array.isArray(tags)) throw new Error('Tags must be an array');
  for (const tag of tags) {
    if (typeof tag !== 'string') throw new Error('Each tag must be a string');
    if (tag.trim().length === 0) throw new Error('Tags cannot be empty strings');
    if (tag.length > 30) throw new Error('Each tag cannot exceed 30 characters');
  }
  return true;
};

export const createNoteValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('content')
    .notEmpty().withMessage('Content is required'),

  body('tags')
    .optional()
    .custom(tagArrayValidator),

  body('isPinned')
    .optional()
    .isBoolean().withMessage('isPinned must be a boolean'),

  body('isArchived')
    .optional()
    .isBoolean().withMessage('isArchived must be a boolean'),
];

export const updateNoteValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('content')
    .optional()
    .notEmpty().withMessage('Content cannot be empty'),

  body('tags')
    .optional()
    .custom(tagArrayValidator),

  body('isPinned')
    .optional()
    .isBoolean().withMessage('isPinned must be a boolean'),

  body('isArchived')
    .optional()
    .isBoolean().withMessage('isArchived must be a boolean'),
];

export const paginationValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),

  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'updatedAt', '-updatedAt', 'title', '-title'])
    .withMessage('sort must be one of: createdAt, -createdAt, updatedAt, -updatedAt, title, -title'),

  query('isPinned')
    .optional()
    .isIn(['true', 'false']).withMessage('isPinned must be "true" or "false"'),

  query('isArchived')
    .optional()
    .isIn(['true', 'false']).withMessage('isArchived must be "true" or "false"'),

  query('tags')
    .optional()
    .isString().withMessage('tags must be a comma-separated string'),
];

export const searchValidator = [
  query('q')
    .trim()
    .notEmpty().withMessage('Search query (q) is required')
    .isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters'),

  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
];

export const mongoIdValidator = [
  param('id')
    .isMongoId().withMessage('Invalid note ID format'),
];
