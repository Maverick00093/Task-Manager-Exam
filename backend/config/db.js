const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Create default categories if they don't exist
        const Category = require('../models/Category');
        const defaultCategories = [
            { name: 'Personal', color: '#0072ff' },
            { name: 'Work', color: '#00c6ff' },
            { name: 'Shopping', color: '#28a745' },
            { name: 'Health', color: '#dc3545' },
            { name: 'Education', color: '#ffc107' }
        ];
        
        for (const cat of defaultCategories) {
            await Category.findOneAndUpdate(
                { name: cat.name },
                cat,
                { upsert: true, new: true }
            );
        }
        
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

connectDB();
