import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import { rateLimit } from 'express-rate-limit';
import { errorHandler, notFoundHandler } from './middlewares/error';
import { logger } from './utils/logger';
import { configureCloudinary } from './config/cloudinary';
import { initializeAI } from './config/ai';

// Initialize external services
configureCloudinary();
initializeAI();


// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import resumeRoutes from './routes/resume.routes';
import jobRoutes from './routes/job.routes';
import interviewRoutes from './routes/interview.routes';
import questionRoutes from './routes/question.routes';
import answerRoutes from './routes/answer.routes';
import feedbackRoutes from './routes/feedback.routes';
import reportRoutes from './routes/report.routes';
import adminRoutes from './routes/admin.routes';
import searchRoutes from './routes/search.routes';

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS — supports multiple allowed origins via comma-separated CLIENT_URL env var
// e.g. CLIENT_URL=https://ai-interview-copilot-sandy.vercel.app,http://localhost:5173
const rawAllowedOrigins = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins: string[] = rawAllowedOrigins
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Always allow localhost in development so local dev never breaks
if (process.env.NODE_ENV !== 'production') {
  if (!allowedOrigins.includes('http://localhost:5173')) {
    allowedOrigins.push('http://localhost:5173');
  }
}

const corsOptions: Parameters<typeof cors>[0] = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/$/, '');
    
    // In development, allow any localhost or 127.0.0.1 origin
    if (process.env.NODE_ENV !== 'production' && /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow any Vercel preview deployment
    if (/\.vercel\.app$/.test(normalizedOrigin)) {
      return callback(null, true);
    }

    if (allowedOrigins.some(o => o.replace(/\/$/, '') === normalizedOrigin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin '${origin}' is not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204, // Some legacy browsers choke on 204 for OPTIONS
};

app.use(cors(corsOptions));
// Explicitly handle preflight OPTIONS for all routes
app.options('*', cors(corsOptions));

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many authentication attempts, please try again later.' },
});

app.use(globalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(compression());

// Sanitize MongoDB injections
app.use(mongoSanitize());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (message) => logger.http(message.trim()) },
  }));
}

// Health check — probes all external dependencies
app.get('/health', async (_req, res) => {
  const start = Date.now();
  const services: Record<string, { status: string; latencyMs?: number; detail?: string }> = {};

  // MongoDB
  try {
    const mongoose = await import('mongoose');
    const readyState = mongoose.default.connection.readyState;
    // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
    const stateMap: Record<number, string> = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    services.mongodb = { status: readyState === 1 ? 'connected' : stateMap[readyState] ?? 'unknown' };
  } catch (e) {
    services.mongodb = { status: 'error', detail: (e as Error).message };
  }

  // Gemini AI — just check the SDK is initialized (avoid burning API quota on every health poll)
  try {
    const { genAI } = await import('./config/ai');
    services.gemini = { status: genAI ? 'configured' : 'not_initialized' };
  } catch (e) {
    services.gemini = { status: 'error', detail: (e as Error).message };
  }

  // Cloudinary — check environment variables are present
  const cloudinaryReady =
    !!process.env.CLOUDINARY_CLOUD_NAME &&
    !!process.env.CLOUDINARY_API_KEY &&
    !!process.env.CLOUDINARY_API_SECRET;
  services.cloudinary = { status: cloudinaryReady ? 'configured' : 'not_configured' };

  const allHealthy = services.mongodb?.status === 'connected';
  const httpStatus = allHealthy ? 200 : 503;

  res.status(httpStatus).json({
    status: allHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    responseTimeMs: Date.now() - start,
    services,
  });
});


// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/search', searchRoutes);

// Not found
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
