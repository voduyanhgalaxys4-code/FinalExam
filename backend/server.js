
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const bookRoutes = require('./routes/bookRoutes');
const bookCopyRoutes = require('./routes/bookCopyRoutes');
const borrowRecordRoutes = require('./routes/borrowRecordRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const renewalRoutes = require('./routes/renewalRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Kiem tra cau hinh moi truong
const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        console.error(`Missing required environment variable: ${key}`);
        process.exit(1);
    }
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Phuc vu giao dien Website
app.use('/website', express.static(
    path.join(__dirname, '../website')
));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/book-copies', bookCopyRoutes);
app.use('/api/borrow-records', borrowRecordRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/renewals', renewalRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Kiem tra server
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Library Service API is running'
    });
});

// Xu ly API khong ton tai
app.use((req, res) => {
    res.status(404).json({
        message: 'API endpoint not found.'
    });
});

// Xu ly loi tap trung
app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        message: err.status && err.status < 500
            ? err.message
            : 'Internal server error.'
    });
});

// Khoi dong server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
