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
  app.use(
    cors({
      origin: frontendUrl,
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

  // API routes
  app.use('/api', apiRoutes);

  // 404 & centralized error handler
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
