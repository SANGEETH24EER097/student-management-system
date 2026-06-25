const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection (FIXED - removed deprecated options)
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edutrack')
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('⚠️  Make sure MongoDB is running!');
});

// Import Routes
try {
    const authRoutes = require('./routes/authRoutes');
    const studentRoutes = require('./routes/studentRoutes');
    const attendanceRoutes = require('./routes/attendanceRoutes');
    const marksRoutes = require('./routes/marks');

    // Use Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/students', studentRoutes);
    app.use('/api/attendance', attendanceRoutes);
    app.use('/api/marks', marksRoutes);
    console.log('✅ Routes loaded successfully');
} catch (error) {
    console.log('⚠️  Routes not found. Creating basic routes...');
}

// Root Route
app.get('/', (req, res) => {
    res.json({
        message: '🚀 EduTrack API is running',
        version: '1.0.0',
        status: 'Server is working!',
        endpoints: {
            auth: '/api/auth',
            students: '/api/students',
            attendance: '/api/attendance',
            marks: '/api/marks'
        }
    });
});

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: '✅ API is working!' });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ 
        message: 'Route not found',
        requestedUrl: req.url 
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📝 Test API: http://localhost:${PORT}/api/test`);
});