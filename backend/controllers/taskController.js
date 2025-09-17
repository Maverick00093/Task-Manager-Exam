const Task = require('../models/Task');
const Category = require('../models/Category');
const { validationResult } = require('express-validator');

// Get tasks based on user role
const getTasks = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        let filter = {};
        
        // If user is not admin, show only their tasks
        if (req.user.role !== 'admin') {
            filter.user = req.user._id;
        }

        // Apply filters
        if (req.query.status) {
            filter.status = req.query.status;
        }
        
        if (req.query.priority) {
            filter.priority = req.query.priority;
        }
        
        if (req.query.category) {
            filter.category = req.query.category;
        }

        const tasks = await Task.find(filter)
            .populate('category', 'name color')
            .populate('user', 'firstName lastName username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalTasks = await Task.countDocuments(filter);
        const totalPages = Math.ceil(totalTasks / limit);

        const categories = await Category.find({ isActive: true }).sort({ name: 1 });

        res.render('tasks/taskList', {
            title: req.user.role === 'admin' ? 'All Tasks' : 'My Tasks',
            tasks,
            categories,
            currentPage: page,
            totalPages,
            filters: req.query,
            user: req.user
        });
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).render('layout', {
            title: 'Error',
            body: '<div class="container mt-5"><div class="alert alert-danger">Failed to load tasks</div></div>',
            user: req.user
        });
    }
};

// Show task form
const showTaskForm = async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true }).sort({ name: 1 });
        
        let task = null;
        if (req.params.id) {
            task = await Task.findById(req.params.id).populate('category');
            
            // Check if user owns the task or is admin
            if (!task || (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString())) {
                return res.redirect('/tasks');
            }
        }

        res.render('tasks/taskForm', {
            title: task ? 'Edit Task' : 'New Task',
            task,
            categories,
            error: null,
            user: req.user
        });
    } catch (error) {
        console.error('Show task form error:', error);
        res.redirect('/tasks');
    }
};

// Create or update task
const saveTask = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const categories = await Category.find({ isActive: true }).sort({ name: 1 });
            return res.render('tasks/taskForm', {
                title: req.params.id ? 'Edit Task' : 'New Task',
                task: req.body,
                categories,
                error: errors.array()[0].msg,
                user: req.user
            });
        }

        const { title, description, category, status, priority, dueDate } = req.body;

        if (req.params.id) {
            // Update existing task
            const task = await Task.findById(req.params.id);
            
            if (!task || (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString())) {
                return res.redirect('/tasks');
            }

            task.title = title;
            task.description = description;
            task.category = category;
            task.status = status;
            task.priority = priority;
            task.dueDate = dueDate || undefined;

            await task.save();
        } else {
            // Create new task
            await Task.create({
                title,
                description,
                category,
                status,
                priority,
                dueDate: dueDate || undefined,
                user: req.user._id
            });
        }

        res.redirect('/tasks');
    } catch (error) {
        console.error('Save task error:', error);
        const categories = await Category.find({ isActive: true }).sort({ name: 1 });
        res.render('tasks/taskForm', {
            title: req.params.id ? 'Edit Task' : 'New Task',
            task: req.body,
            categories,
            error: 'Failed to save task. Please try again.',
            user: req.user
        });
    }
};

// Delete task
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task || (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString())) {
            return res.status(404).json({ error: 'Task not found' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ error: 'Failed to delete task' });
    }
};

// Toggle task status
const toggleTaskStatus = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task || (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString())) {
            return res.status(404).json({ error: 'Task not found' });
        }

        if (task.status === 'completed') {
            task.status = 'pending';
        } else {
            task.status = 'completed';
        }

        await task.save();
        res.json({ success: true, status: task.status });
    } catch (error) {
        console.error('Toggle task status error:', error);
        res.status(500).json({ error: 'Failed to update task status' });
    }
};

module.exports = {
    getTasks,
    showTaskForm,
    saveTask,
    deleteTask,
    toggleTaskStatus
};
