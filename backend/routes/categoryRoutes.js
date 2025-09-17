const express = require('express');
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .isLength({ max: 30 })
        .withMessage('Category name cannot exceed 30 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Description cannot exceed 200 characters'),
    body('color')
        .optional()
        .matches(/^#[0-9A-F]{6}$/i)
        .withMessage('Please enter a valid hex color')
];

// Apply authentication and admin role to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// Routes
router.get('/', categoryController.getCategories);
router.post('/', categoryValidation, categoryController.createCategory);
router.patch('/:id/toggle', categoryController.toggleCategoryStatus);
router.put('/:id', categoryValidation, categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
