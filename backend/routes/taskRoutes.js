const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const taskValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Task title is required')
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
    body('category')
        .notEmpty()
        .withMessage('Category is required')
        .isMongoId()
        .withMessage('Invalid category'),
    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'completed'])
        .withMessage('Invalid status'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Invalid priority'),
    body('dueDate')
        .optional()
        .isISO8601()
        .withMessage('Invalid due date format')
];

// Apply authentication to all routes
router.use(authenticateToken);

// Routes
router.get('/', taskController.getTasks);
router.get('/new', taskController.showTaskForm);
router.get('/edit/:id', taskController.showTaskForm);
router.post('/new', taskValidation, taskController.saveTask);
router.post('/edit/:id', taskValidation, taskController.saveTask);
router.delete('/:id', taskController.deleteTask);
router.patch('/:id/toggle', taskController.toggleTaskStatus);

module.exports = router;
