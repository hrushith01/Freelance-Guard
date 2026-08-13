// backend/server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');
const emailService = require('./services/emailService');

// Import routes
const contractsRouter = require('./routes/contracts');
const milestonesRouter = require('./routes/milestones');
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - Allow all localhost origins
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        // Allow any localhost origin
        if (origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/contracts', contractsRouter);
app.use('/api', milestonesRouter);
app.use('/api/auth', authRouter);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

// Database sync and server start
async function startServer() {
    try {
        // Test database connection
        await sequelize.authenticate();
        console.log('✓ Database connection established successfully.');

        // Sync models (create tables if not exist)
        await sequelize.sync({ alter: true });
        console.log('✓ Database models synchronized.');

        // Initialize email service
        console.log('');
        console.log('Email Configuration:');
        console.log(`  - EMAIL_PROVIDER: ${process.env.EMAIL_PROVIDER || 'demo'}`);
        console.log(`  - GMAIL_USER: ${process.env.GMAIL_USER || 'not set'}`);
        console.log(`  - GMAIL_APP_PASSWORD: ${process.env.GMAIL_APP_PASSWORD ? '****' + process.env.GMAIL_APP_PASSWORD.slice(-4) : 'not set'}`);

        emailService.initTransporter();
        const emailOk = await emailService.verifyConnection();
        if (emailOk) {
            console.log('✓ Email service ready.');
        } else {
            console.log('⚠ Email service failed - using demo mode.');
        }

        // Start server
        app.listen(PORT, () => {
            console.log('');
            console.log(`✓ Server running on http://localhost:${PORT}`);
            console.log(`  - API Health: http://localhost:${PORT}/api/health`);
            console.log(`  - Contracts:  http://localhost:${PORT}/api/contracts`);
        });
    } catch (error) {
        console.error('✗ Unable to start server:', error);
        process.exit(1);
    }
}

startServer();

