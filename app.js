import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './src/routes/auth.routes.js';
import notesRoutes from './src/routes/notes.routes.js';
import notFound from './src/middlewares/notFound.middleware.js';
import errorHandler from './src/middlewares/error.middleware.js';

const app = express();

// ── Security Headers ────────────────────────────────────────────────────────
// Helmet sets a collection of HTTP headers that protect against common web
// vulnerabilities (XSS, clickjacking, MIME sniffing, etc.)
app.use(helmet());

// ── CORS ────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ────────────────────────────────────────────────────────────
// General limiter: 100 requests per 15 minutes (applied to all routes)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

// Auth limiter: 10 requests per 15 minutes (stricter to prevent brute-force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

app.use(generalLimiter);

// ── Request Logging ──────────────────────────────────────────────────────────
// Use compact 'combined' format in production for log aggregators
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Body Parsing ─────────────────────────────────────────────────────────────
// 10kb limit prevents extremely large payload attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/notes', notesRoutes);

// ── Error Handling ───────────────────────────────────────────────────────────
// 404 must come after all routes; global error handler must be last
app.use(notFound);
app.use(errorHandler);

export default app;
