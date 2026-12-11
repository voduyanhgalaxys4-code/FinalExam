
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
    try {
        if (
            !process.env.ADMIN_NAME ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD
        ) {
            throw new Error('ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env');
        }

        if (process.env.ADMIN_PASSWORD.length < 8) {
            throw new Error('Admin password must contain at least 8 characters.');
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: process.env.ADMIN_EMAIL.toLowerCase()
        });

        if (existingUser) {
            if (existingUser.role === 'admin') {
                console.log('Admin account already exists.');
            } else {
                console.log('This email already belongs to another account.');
            }

            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await User.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin account created successfully.');
        console.log(`Email: ${process.env.ADMIN_EMAIL}`);
    } catch (error) {
        console.error('Admin initialization failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();
