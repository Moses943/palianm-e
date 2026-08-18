const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const roleRoutes = require('./routes/roleRoutes');
const provinceRoutes = require('./routes/provinceRoutes');
const branchRoutes = require('./routes/branchRoutes');
const branchCodeRoutes = require('./routes/branchCodeRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// --- Security & platform middleware ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Global API rate limit (protects against brute force / abuse beyond login)
app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// --- Health check ---
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FMEAS API', phase: 1 }));

// --- Routes (Phase 1) ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/provinces', provinceRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/branch-codes', branchCodeRoutes);

// --- 404 + error handling ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;
