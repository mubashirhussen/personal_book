import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getEnv } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import apiRoutes from './routes/index.js';

export function createApp() {
  const app = express();
  const { isProduction, frontendUrl } = getEnv();

  // Security headers
  app.use(helmet());

  // CORS restricted to the configured frontend origin
  // In local development, allow both localhost and 127.0.0.1 on the same port
  const allowedOrigins = isProduction
    ? [frontendUrl]
    : [
        frontendUrl,
        frontendUrl.replace('localhost', '127.0.0.1'),
        frontendUrl.replace('127.0.0.1', 'localhost'),
      ];

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no Origin header (curl, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // HTTP request logging (avoid noisy logs during automated tests)
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(isProduction ? 'combined' : 'dev'));
  }

  // Body & cookie parsing with strict payload size limits
  app.use(express.json({ limit: '16kb' }));
  app.use(express.urlencoded({ extended: false, limit: '16kb' }));
  app.use(cookieParser());

  // Root API info route
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Personal Book Manager API is live.',
      health: '/api/health',
      frontend: frontendUrl,
      endpoints: [
        '/api/health',
        '/api/auth',
        '/api/books',
        '/api/catalogue',
        '/api/my-books',
        '/api/dashboard',
        '/api/reading-goals',
        '/api/reading-progress',
        '/api/reading-sessions',
        '/api/ratings',
        '/api/reviews',
        '/api/notes',
        '/api/highlights',
        '/api/recommendations',
        '/api/challenges',
        '/api/achievements',
        '/api/reading-calendar',
        '/api/reading-activity',
        '/api/reading-statistics',
        '/api/admin',
      ],
    });
  });

  // API routes
  app.use('/api', apiRoutes);

  // 404 & centralized error handler
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
