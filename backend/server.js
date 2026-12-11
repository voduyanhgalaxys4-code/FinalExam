
require('dotenv').config();

const express = require('express');
const cors = require('cors');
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

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API xác thực
app.use('/api/auth', authRoutes);

// API quản lý người dùng
app.use('/api/users', userRoutes);

// API quản lý đầu sách
app.use('/api/books', bookRoutes);

// API quản lý bản sách
app.use('/api/book-copies', bookCopyRoutes);

// API quản lý mượn và trả sách
app.use('/api/borrow-records', borrowRecordRoutes);

// API đặt trước sách
app.use('/api/reservations', reservationRoutes);

// API yêu cầu gia hạn
app.use('/api/renewals', renewalRoutes);

// API Dashboard
app.use('/api/dashboard', dashboardRoutes);

// Kiểm tra Server
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Library Service API is running'
    });
});

// Khởi chạy Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
};

startServer();
