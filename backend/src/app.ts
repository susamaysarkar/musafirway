import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env, PROJECT_ROOT } from './config/env';
import { ensureUploadDirectory } from './config/storage';
import { apiV1Router } from './routes';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  // Trust Hostinger / reverse-proxy X-Forwarded-* headers for HTTPS cookies & rate limiting
  app.set('trust proxy', 1);

  const allowedOrigins = env.FRONTEND_URL.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/+$/, '');
        if (env.NODE_ENV !== 'production' || allowedOrigins.includes(normalized)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));
  app.use(cookieParser());

  if (env.NODE_ENV !== 'test') {
    app.use(morgan('short'));
  }

  const globalApiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Static uploaded attachments (vouchers, KYC docs, itinerary PDFs)
  const uploadDir = ensureUploadDirectory();
  app.use('/uploads', express.static(uploadDir));

  // Versioned REST API
  app.use('/api/v1', globalApiLimiter, apiV1Router);

  // Unified production mode: serve compiled Vite frontend from ../dist when present (e.g. Hostinger Web App)
  const frontendDistDir = path.resolve(PROJECT_ROOT, 'dist');
  const frontendIndexHtml = path.join(frontendDistDir, 'index.html');

  if (env.NODE_ENV === 'production' && fs.existsSync(frontendIndexHtml)) {
    app.use(
      express.static(frontendDistDir, {
        index: false,
        maxAge: '7d',
      })
    );

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(frontendIndexHtml);
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        name: 'MusafirWay — Tour & Travel Management Platform API',
        tagline: 'Every Journey Has a Story.',
        version: '1.0.0',
        health: '/api/v1/health',
      });
    });
  }

  app.use((req, res) => {
    res.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: `MusafirWay API route not found: ${req.method} ${req.originalUrl}`,
      },
    });
  });
  app.use(errorHandler);

  return app;
}

export const app = createApp();

