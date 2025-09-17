const Category = require('../models/Category');
const Task = require('../models/Task');
const { validationResult } = require('express-validator');

// Get all categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.render('categories/categoryForm', {
            title: 'Manage Categories',
            categories,
            error: null,
            success: req.query.success,
            user: req.user
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).render('layout', {
            title: 'Error',
            body: '<div class="container mt-5"><div class="alert alert-danger">Failed to load categories</div></div>',
            user: req.user
        });
    }
};

// Create category
const createCategory = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const categories = await Category.find().sort({ name: 1 });
            return res.render('categories/categoryForm', {
                title: 'Manage Categories',
                categories,
                error: errors.array()[0].msg,
                success: null,
                user: req.user
            });
        }

        const { name, description, color } = req.body;

        // Check if category already exists
        const existingCategory = await Category.findOne({ 
            name: { $regex: new RegExp('^' + name + '$', 'i') } 
        });

        if (existingCategory) {
            const categories = await Category.find().sort({ name: 1 });
            return res.render('categories/categoryForm', {
                title: 'Manage Categories',
                categories,
                error: 'Category with this name already exists',
                success: null,
                user: req.user
            });
        }

        await Category.create({
            name: name.trim(),
            description: description?.trim(),
            color: color || '#0072ff'
        });

        res.redirect('/categories?success=Category created successfully');
    } catch (error) {
        console.error('Create category error:', error);
        const categories = await Category.find().sort({ name: 1 });
        res.render('categories/categoryForm', {
            title: 'Manage Categories',
            categories,
            error: 'Failed to create category. Please try again.',
            success: null,
            user: req.user
        });
    }
};

// Toggle category status
const toggleCategoryStatus = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        category.isActive = !category.isActive;
        await category.save();

        res.json({ 
            success: true, 
            isActive: category.isActive,
            message: `Category ${category.isActive ? 'activated' : 'deactivated'} successfully`
        });
    } catch (error) {
        console.error('Toggle category status error:', error);
        res.status(500).json({ error: 'Failed to update category status' });
    }
};

// Delete category
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if category is being used by any tasks
        const tasksCount = await Task.countDocuments({ category: req.params.id });
        
        if (tasksCount > 0) {
            return res.status(400).json({ 
                error: `Cannot delete category. It is being used by ${tasksCount} task(s).` 
            });
        }

        await Category.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
};

// Update category
const updateCategory = async (req, res) => {
    try {
        const { name, description, color } = req.body;
        
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if name conflicts with another category
        const existingCategory = await Category.findOne({ 
            name: { $regex: new RegExp('^' + name + '$', 'i') },
            _id: { $ne: req.params.id }
        });

        if (existingCategory) {
            return res.status(400).json({ error: 'Category with this name already exists' });
        }

        category.name = name.trim();
        category.description = description?.trim();
        category.color = color || '#0072ff';

        await category.save();
        res.json({ success: true, message: 'Category updated successfully' });
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
};

module.exports = {
    getCategories,
    createCategory,
    toggleCategoryStatus,
    deleteCategory,
    updateCategory
};
