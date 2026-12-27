import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { env } from './config/env.js';
import { checkOrigin } from './middleware/security.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.trustProxy);
  app.use(
    helmet({
      // Do not force HTTPS on subresources when the app is served over plain HTTP.
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: env.cookieSecure ? [] : null } },
    }),
  );
  app.use(cors({ origin: env.clientUrls, credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());

  app.use('/api', checkOrigin);
  app.use('/api/auth', authRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api', notFound);

  // In production the API also serves the built React app.
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
  if (env.isProd && existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
