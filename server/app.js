const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const userRoutes = require('./routes/user.routes');
const projectRoutes = require('./routes/project.routes');
const taskRoutes = require('./routes/task.routes');
const notificationRoutes = require('./routes/notification.routes');
const chatRoutes = require('./routes/chat.routes');

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration
const sanitizeUrl = (url) => {
  if (!url) return '';
  let cleaned = String(url)
    .trim()
    .replace(/^["'=]+/, '')
    .replace(/["']+$/, '')
    .replace(/\s+/g, '')
    .replace(/\/+$/, '');
  if (cleaned && !cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `https://${cleaned}`;
  }
  return cleaned;
};

const frontendUrl = sanitizeUrl(process.env.FRONTEND_URL) || 'http://localhost:3000';
const allowedOrigins = [
  frontendUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile, curl) or matching allowed list / vercel domains
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive CORS for demo deployment
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Rate Limiting to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 auth requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Too many authentication attempts from this IP, please try again after 15 minutes',
  },
});

// Request Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limiter to auth routes
app.use('/api/auth', authLimiter);
app.use('/auth', authLimiter);

// API Routes (supports both /api/* and root /* endpoints)
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/profile', profileRoutes);
app.use('/api/users', userRoutes);
app.use('/users', userRoutes);

// Project routes (Manager & Admin create; Employee sees assigned)
app.use('/api/projects', projectRoutes);
app.use('/projects', projectRoutes);

// Task routes (Manager & Admin create/assign; Employee updates own)
app.use('/api/tasks', taskRoutes);
app.use('/tasks', taskRoutes);

// Notification routes
app.use('/api/notifications', notificationRoutes);
app.use('/notifications', notificationRoutes);

// Chat AI routes
app.use('/api/chat', chatRoutes);
app.use('/chat', chatRoutes);

// Health check endpoint
app.get(['/api/health', '/health'], (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred on the server',
  });
});

module.exports = app;
